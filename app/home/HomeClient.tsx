'use client';

import { useRouter } from 'next/navigation';
import { useInfiniteQuery, useQuery, useQueryClient } from '@tanstack/react-query';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Feed } from '@/components/feed/Feed';
import { RightRail } from '@/components/layout/RightRail';
import { Sidebar } from '@/components/layout/Sidebar';
import { Topbar } from '@/components/layout/Topbar';
import { useNotifications } from '@/hooks/useNotifications';
import { useSupabaseAuth } from '@/lib/supabase/useAuth';
import { env, isSupabaseConfigured } from '@/lib/env';
import { createSupabaseBrowserClient } from '@/lib/supabase/client';
import { CameraModal } from '@/components/modals/CameraModal';
import { DeletePostModal } from '@/components/modals/DeletePostModal';
import { StoryViewer } from '@/components/stories/StoryViewer';
import { VibeDesktopUI } from '@/components/ui/VibeDesktopUI';
import { VibePhoneUI } from '@/components/ui/VibePhoneUI';
import {
  addComment as addCommentRequest,
  deleteComment as deleteCommentRequest,
  editComment,
} from '@/lib/api/comments';
import { uploadMediaAsset } from '@/lib/api/media';
import {
  listConversation,
  listFollowing,
  sendMessageToUser,
} from '@/lib/api/messages';
import {
  archivePost as archivePostRequest,
  createPost,
  deletePost as deletePostRequest,
  editPost,
  listPosts,
  reactToPost as reactToPostRequest,
} from '@/lib/api/posts';
import { getCurrentProfile, updateCurrentProfile, updateFollow } from '@/lib/api/profiles';
import { searchPosts, searchUsers } from '@/lib/api/search';
import { listStories } from '@/lib/api/stories';
import { rankPosts } from '@/lib/feed/ranking';
import { evryTheme } from '@/lib/theme';
import type {
  ChatMessage,
  CommentItem,
  ComposerMode,
  Friend,
  MediaKind,
  MobileTab,
  Post,
  ThemeMode,
  ToastMessage,
  Visibility,
} from '@/types/social';

export default function HomeClient() {
  const router = useRouter();
  const { user, signOut } = useSupabaseAuth();
  const queryClient = useQueryClient();

  const [posts, setPosts] = useState<Post[]>([]);
  const [feedView, setFeedView] = useState<'EVERYONE' | 'FOLLOWING'>('EVERYONE');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const loadMoreRef = useRef<HTMLDivElement | null>(null);
  const [draft, setDraft] = useState('');
  const [mode, setMode] = useState<ComposerMode>('TEXT');
  const [visibility, setVisibility] = useState<Visibility>('EVERYONE');
  const [mediaPreview, setMediaPreview] = useState<string | null>(null);
  const [mediaFile, setMediaFile] = useState<File | Blob | null>(null);
  const [mediaKind, setMediaKind] = useState<MediaKind>(null);
  const [loading, setLoading] = useState(false);
  const [uploadingMedia, setUploadingMedia] = useState(false);

  const [profilePreview, setProfilePreview] = useState<string | null>(null);
  const [coverPreview, setCoverPreview] = useState<string | null>(null);
  const [editingPostId, setEditingPostId] = useState<string | null>(null);
  const [editDraft, setEditDraft] = useState('');
  const [editMediaPreview, setEditMediaPreview] = useState<string | null>(null);
  const [editMediaFile, setEditMediaFile] = useState<File | Blob | null>(null);
  const [editMediaKind, setEditMediaKind] = useState<MediaKind>(null);

  const [isRecordingPost, setIsRecordingPost] = useState(false);
  const [isRecordingEdit, setIsRecordingEdit] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Post | null>(null);
  const [openCommentsPostId, setOpenCommentsPostId] = useState<string | null>(null);
  const [commentDrafts, setCommentDrafts] = useState<Record<string, string>>({});
  const [commentVoiceDrafts, setCommentVoiceDrafts] = useState<Record<string, string>>({});
  const [recordingCommentKey, setRecordingCommentKey] = useState<string | null>(null);
  const [editingCommentId, setEditingCommentId] = useState<string | null>(null);
  const [editCommentDraft, setEditCommentDraft] = useState('');
  const [editCommentVoiceUrl, setEditCommentVoiceUrl] = useState<string | null>(null);
  const [friends, setFriends] = useState<Friend[]>([]);
  const [friendNameDraft, setFriendNameDraft] = useState('');
  const [friendUsernameDraft, setFriendUsernameDraft] = useState('');
  const [activeChat, setActiveChat] = useState<Friend | null>(null);
  const [chatDraft, setChatDraft] = useState('');
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [now, setNow] = useState(0);
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const [cameraOpen, setCameraOpen] = useState(false);
  const [cameraFacingMode, setCameraFacingMode] = useState<'user' | 'environment'>('user');
  const [cameraError, setCameraError] = useState('');
  const [isRecordingCamera, setIsRecordingCamera] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [mobileTab, setMobileTab] = useState<MobileTab>('HOME');
  const [themeMode, setThemeMode] = useState<ThemeMode>('system');
  const [isMobileLayout, setIsMobileLayout] = useState<boolean | null>(null);
  const [activeStoryIndex, setActiveStoryIndex] = useState<number | null>(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const postsQuery = useInfiniteQuery({
    queryKey: ['posts', feedView, debouncedSearch],
    queryFn: ({ pageParam }) =>
      listPosts({
        cursor: pageParam,
        feed: feedView,
        search: debouncedSearch,
        limit: 10,
      }),
    initialPageParam: null as string | null,
    getNextPageParam: (lastPage) => lastPage.nextCursor,
    staleTime: 30_000,
  });
  const currentProfileQuery = useQuery({
    queryKey: ['current-profile'],
    queryFn: getCurrentProfile,
    enabled: Boolean(user),
  });
  const friendsQuery = useQuery({
    queryKey: ['following'],
    queryFn: listFollowing,
  });
  const storiesQuery = useQuery({
    queryKey: ['stories'],
    queryFn: listStories,
  });
  const userSearchTerm = `${friendNameDraft} ${friendUsernameDraft}`.trim();
  const userSearchQuery = useQuery({
    queryKey: ['search-users', userSearchTerm],
    queryFn: () => searchUsers(userSearchTerm),
    enabled: userSearchTerm.length > 1,
  });
  const accountSearchTerm = searchQuery.trim();
  const accountSearchQuery = useQuery({
    queryKey: ['account-search-users', accountSearchTerm],
    queryFn: () => searchUsers(accountSearchTerm),
    enabled: accountSearchTerm.length > 1,
  });
  const postSearchQuery = useQuery({
    queryKey: ['account-search-posts', accountSearchTerm],
    queryFn: () => searchPosts(accountSearchTerm),
    enabled: accountSearchTerm.length > 1,
  });
  const discoverUsersQuery = useQuery({
    queryKey: ['discover-users'],
    queryFn: () => searchUsers(''),
    enabled: Boolean(user) && userSearchTerm.length === 0,
  });
  const conversationQuery = useQuery({
    queryKey: ['conversation', activeChat?.username],
    queryFn: () => listConversation(activeChat!.username),
    enabled: Boolean(activeChat),
  });

  const {
    notifications,
    unreadCount,
    isLoading: notificationsLoading,
    markAllRead,
  } = useNotifications();

  const postsLoading = postsQuery.isLoading && posts.length === 0;
  const isFetchingMore = postsQuery.isFetchingNextPage;
  const hasMorePosts = Boolean(postsQuery.hasNextPage);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const editFileInputRef = useRef<HTMLInputElement | null>(null);
  const profileInputRef = useRef<HTMLInputElement | null>(null);
  const coverInputRef = useRef<HTMLInputElement | null>(null);
  const storiesRef = useRef<HTMLDivElement | null>(null);
  const cameraVideoRef = useRef<HTMLVideoElement | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const commentMediaRecorderRef = useRef<MediaRecorder | null>(null);
  const cameraRecorderRef = useRef<MediaRecorder | null>(null);
  const cameraStreamRef = useRef<MediaStream | null>(null);
  const cameraDiscardRef = useRef(false);
  const audioChunksRef = useRef<Blob[]>([]);
  const commentAudioChunksRef = useRef<Blob[]>([]);
  const cameraChunksRef = useRef<Blob[]>([]);

  const displayName = useMemo(() => {
    return user?.displayName || user?.username || 'EVRY User';
  }, [user]);

  const profilePosts = useMemo(() => {
    return posts.filter(
      (post) =>
        post.clerkUserId === user?.id &&
        !post.archived &&
        new Date(post.expiresAt).getTime() > now
    );
  }, [now, posts, user?.id]);

  const storyUsers = useMemo(() => {
    return storiesQuery.data || [];
  }, [storiesQuery.data]);

  const rankedPosts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    const filteredPosts = posts
      .filter((post) => {
        if (!query) return true;

        return [
          post.content,
          post.authorName,
          post.authorUsername || '',
          post.visibility || '',
          post.type,
        ]
          .join(' ')
          .toLowerCase()
          .includes(query);
      });

    return rankPosts(filteredPosts, now);
  }, [now, posts, searchQuery]);

  const trendingTerms = useMemo(() => {
    const counts = new Map<string, number>();

    posts.forEach((post) => {
      const words = post.content.match(/#[\w]+|[A-Za-z][A-Za-z0-9]{3,}/g) || [];

      words.forEach((word) => {
        const key = word.toLowerCase();
        counts.set(key, (counts.get(key) || 0) + 1 + post.likes + post.comments);
      });
    });

    return [...counts.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([term, score]) => ({ term, score }));
  }, [posts]);

  const evryStore = useMemo(
    () => ({
      posts,
      notifications,
      messages: chatMessages,
      bookmarks: posts.filter((post) => post.archived),
      profile: currentProfileQuery.data || null,
      trending: trendingTerms,
    }),
    [chatMessages, currentProfileQuery.data, notifications, posts, trendingTerms]
  );

  useEffect(() => {
    const syncTimer = window.setTimeout(() => setNow(Date.now()), 0);
    const timer = window.setInterval(() => setNow(Date.now()), 60000);
    return () => {
      window.clearTimeout(syncTimer);
      window.clearInterval(timer);
    };
  }, []);

  useEffect(() => {
    const mediaQuery = window.matchMedia('(max-width: 1023px)');
    const syncLayout = () => setIsMobileLayout(mediaQuery.matches);

    syncLayout();
    mediaQuery.addEventListener('change', syncLayout);

    return () => mediaQuery.removeEventListener('change', syncLayout);
  }, []);

  useEffect(() => {
    const savedTheme = localStorage.getItem('evry_theme_mode');
    let syncTheme: number | undefined;

    if (savedTheme === 'light' || savedTheme === 'dark' || savedTheme === 'system') {
      syncTheme = window.setTimeout(() => setThemeMode(savedTheme), 0);
    }

    return () => {
      if (syncTheme) window.clearTimeout(syncTheme);
    };
  }, []);

  useEffect(() => {
    const savedDraft = localStorage.getItem('evry_post_draft');
    let syncDraft: number | undefined;

    if (savedDraft) {
      syncDraft = window.setTimeout(() => setDraft((current) => current || savedDraft), 0);
    }

    return () => {
      if (syncDraft) window.clearTimeout(syncDraft);
    };
  }, []);

  useEffect(() => {
    localStorage.setItem('evry_post_draft', draft);
  }, [draft]);

  useEffect(() => {
    const systemQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const applyTheme = () => {
      const resolvedTheme =
        themeMode === 'system' ? (systemQuery.matches ? 'dark' : 'light') : themeMode;

      document.documentElement.classList.toggle('dark', resolvedTheme === 'dark');
      document.documentElement.classList.toggle('light', resolvedTheme === 'light');
      document.documentElement.dataset.themeMode = themeMode;
      document.documentElement.style.colorScheme = resolvedTheme;
      localStorage.setItem('evry_theme_mode', themeMode);
    };

    applyTheme();
    systemQuery.addEventListener('change', applyTheme);

    return () => systemQuery.removeEventListener('change', applyTheme);
  }, [themeMode]);

  useEffect(() => {
    let interval: ReturnType<typeof setInterval> | undefined;

    if (isRecordingPost || isRecordingEdit || recordingCommentKey || isRecordingCamera) {
      interval = setInterval(() => {
        setRecordingSeconds((prev) => prev + 1);
      }, 1000);
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isRecordingPost, isRecordingEdit, recordingCommentKey, isRecordingCamera]);

  useEffect(() => {
    return () => {
      cameraStreamRef.current?.getTracks().forEach((track) => track.stop());
    };
  }, []);

  useEffect(() => {
    if (!currentProfileQuery.data) return;

    const syncTimer = window.setTimeout(() => {
      setProfilePreview((current) => current || currentProfileQuery.data?.avatarUrl || null);
      setCoverPreview((current) => current || currentProfileQuery.data?.coverUrl || null);
    }, 0);

    return () => window.clearTimeout(syncTimer);
  }, [currentProfileQuery.data]);

  useEffect(() => {
    if (friendsQuery.data) {
      const syncTimer = window.setTimeout(() => {
        setFriends(friendsQuery.data || []);
      }, 0);

      return () => window.clearTimeout(syncTimer);
    }
  }, [friendsQuery.data]);

  useEffect(() => {
    if (conversationQuery.data) {
      const syncTimer = window.setTimeout(() => {
        setChatMessages(conversationQuery.data || []);
      }, 0);

      return () => window.clearTimeout(syncTimer);
    }
  }, [conversationQuery.data]);

  useEffect(() => {
    if (postsQuery.data) {
      const syncTimer = window.setTimeout(() => {
        setPosts(postsQuery.data.pages.flatMap((page) => page.posts));
      }, 0);

      return () => window.clearTimeout(syncTimer);
    }
  }, [postsQuery.data]);

  useEffect(() => {
    if (!user || !isSupabaseConfigured(env)) return;

    const supabase = createSupabaseBrowserClient();
    const channel = supabase
      .channel('evry-posts-feed')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'posts' },
        () => {
          queryClient.invalidateQueries({ queryKey: ['posts'] });
        }
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'likes' },
        () => {
          queryClient.invalidateQueries({ queryKey: ['posts'] });
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [queryClient, user]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(searchQuery.trim());
    }, 280);

    return () => window.clearTimeout(timer);
  }, [searchQuery]);

  useEffect(() => {
    const syncTimer = window.setTimeout(() => {
      setPosts([]);
    }, 0);

    return () => window.clearTimeout(syncTimer);
  }, [feedView, debouncedSearch]);

  const loadMorePosts = useCallback(async () => {
    try {
      if (!postsQuery.hasNextPage || postsQuery.isFetchingNextPage) return;
      await postsQuery.fetchNextPage();
    } catch {
      showToast('Could not load more posts.', 'error');
    }
  }, [postsQuery]);

  useEffect(() => {
    if (!loadMoreRef.current || !hasMorePosts) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          loadMorePosts();
        }
      },
      {
        rootMargin: '220px',
      }
    );

    observer.observe(loadMoreRef.current);
    return () => observer.disconnect();
  }, [hasMorePosts, loadMorePosts]);

  function showToast(text: string, tone: ToastMessage['tone'] = 'info') {
    const id = crypto.randomUUID();
    setToasts((current) => [...current, { id, text, tone }]);
    window.setTimeout(() => {
      setToasts((current) => current.filter((toast) => toast.id !== id));
    }, 3200);
  }

  async function loadPosts() {
    try {
      const result = await postsQuery.refetch();
      if (result.data) {
        setPosts(result.data.pages.flatMap((page) => page.posts));
      }
    } catch {
      showToast('Could not refresh posts.', 'error');
    }
  }

  function chooseMode(nextMode: ComposerMode) {
    setMode(nextMode);
  }

  function clearComposer() {
    setDraft('');
    revokePreviewUrl(mediaPreview);
    setMediaPreview(null);
    setMediaFile(null);
    setMediaKind(null);
    setMode('TEXT');
    setVisibility('EVERYONE');
  }

  function revokePreviewUrl(value: string | null) {
    if (value?.startsWith('blob:')) {
      URL.revokeObjectURL(value);
    }
  }

  function createPreviewUrl(file: File | Blob) {
    return URL.createObjectURL(file);
  }

  function isFileTooLarge(file: File | Blob) {
    return file.size > 50 * 1024 * 1024;
  }

  function handleFile(file: File | undefined) {
    if (!file) return;
    if (isFileTooLarge(file)) {
      showToast('Media file is too large. Max size is 50MB.', 'error');
      return;
    }

    revokePreviewUrl(mediaPreview);
    const previewUrl = createPreviewUrl(file);
    setMediaPreview(previewUrl);
    setMediaFile(file);
    setMediaKind(file.type.startsWith('video') ? 'VIDEO' : 'IMAGE');
    setMode('MEDIA');
    showToast('Media ready to post.', 'success');
  }

  function handleEditFile(file: File | undefined) {
    if (!file) return;
    if (isFileTooLarge(file)) {
      showToast('Replacement media is too large. Max size is 50MB.', 'error');
      return;
    }

    revokePreviewUrl(editMediaPreview);
    const previewUrl = createPreviewUrl(file);
    setEditMediaPreview(previewUrl);
    setEditMediaFile(file);
    setEditMediaKind(file.type.startsWith('video') ? 'VIDEO' : 'IMAGE');
    showToast('Replacement media ready.', 'success');
  }

  async function handleProfilePhoto(file: File | undefined) {
    if (!file) return;
    if (isFileTooLarge(file)) {
      showToast('Profile photo is too large. Max size is 50MB.', 'error');
      return;
    }

    revokePreviewUrl(profilePreview);
    const previewUrl = createPreviewUrl(file);
    setProfilePreview(previewUrl);

    try {
      const upload = await uploadMediaAsset({ file, type: 'IMAGE' });
      const updatedProfile = await updateCurrentProfile({ avatarUrl: upload.url });
      setProfilePreview(upload.url);
      queryClient.setQueryData(['current-profile'], updatedProfile);
      showToast('Profile photo saved.', 'success');
    } catch (error) {
      showToast(
        error instanceof Error
          ? error.message
          : 'Could not upload profile photo. Please try again.',
        'error'
      );
    }
  }

  async function handleCoverPhoto(file: File | undefined) {
    if (!file) return;
    if (isFileTooLarge(file)) {
      showToast('Cover photo is too large. Max size is 50MB.', 'error');
      return;
    }

    revokePreviewUrl(coverPreview);
    const previewUrl = createPreviewUrl(file);
    setCoverPreview(previewUrl);

    try {
      const upload = await uploadMediaAsset({ file, type: 'IMAGE' });
      const updatedProfile = await updateCurrentProfile({ coverUrl: upload.url });
      setCoverPreview(upload.url);
      queryClient.setQueryData(['current-profile'], updatedProfile);
      showToast('Cover photo saved.', 'success');
    } catch (error) {
      showToast(
        error instanceof Error
          ? error.message
          : 'Could not upload cover photo. Please try again.',
        'error'
      );
    }
  }

  function attachCameraStream(stream: MediaStream) {
    if (!cameraVideoRef.current) return;

    cameraVideoRef.current.srcObject = stream;
    cameraVideoRef.current.play().catch(() => undefined);
  }

  function closeCamera() {
    if (isRecordingCamera) {
      cameraDiscardRef.current = true;
      cameraRecorderRef.current?.stop();
      setIsRecordingCamera(false);
    }

    cameraStreamRef.current?.getTracks().forEach((track) => track.stop());
    cameraStreamRef.current = null;

    if (cameraVideoRef.current) {
      cameraVideoRef.current.srcObject = null;
    }

    setCameraOpen(false);
    setCameraError('');
    setRecordingSeconds(0);
  }

  async function openCamera(nextFacingMode = cameraFacingMode) {
    try {
      setCameraError('');
      cameraStreamRef.current?.getTracks().forEach((track) => track.stop());

      let stream: MediaStream;

      try {
        stream = await navigator.mediaDevices.getUserMedia({
          audio: true,
          video: {
            facingMode: nextFacingMode,
          },
        });
      } catch {
        stream = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: nextFacingMode,
          },
        });
      }

      cameraStreamRef.current = stream;
      setCameraOpen(true);
      setCameraFacingMode(nextFacingMode);
      window.setTimeout(() => attachCameraStream(stream), 0);
    } catch {
      setCameraOpen(true);
      setCameraError('Camera access was blocked. Allow camera and microphone permission, then try again.');
    }
  }

  async function switchCamera() {
    const nextFacingMode = cameraFacingMode === 'user' ? 'environment' : 'user';
    await openCamera(nextFacingMode);
  }

  function captureCameraPhoto() {
    const video = cameraVideoRef.current;
    if (!video || !video.videoWidth || !video.videoHeight) return;

    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    const context = canvas.getContext('2d');
    if (!context) return;

    context.drawImage(video, 0, 0, canvas.width, canvas.height);
    canvas.toBlob((blob) => {
      if (!blob) return;

      if (isFileTooLarge(blob)) {
        showToast('Captured photo is too large. Try again with a smaller frame.', 'error');
        return;
      }

      revokePreviewUrl(mediaPreview);
      const previewUrl = createPreviewUrl(blob);
      setMediaPreview(previewUrl);
      setMediaFile(blob);
      setMediaKind('IMAGE');
      setMode('MEDIA');
      showToast('Photo captured.', 'success');
      closeCamera();
    }, 'image/jpeg', 0.92);
  }

  function startCameraVideoRecording() {
    const stream = cameraStreamRef.current;
    if (!stream) return;

    const recorder = new MediaRecorder(stream);
    cameraRecorderRef.current = recorder;
    cameraChunksRef.current = [];
    cameraDiscardRef.current = false;

    recorder.ondataavailable = (event) => {
      if (event.data.size > 0) {
        cameraChunksRef.current.push(event.data);
      }
    };

    recorder.onstop = () => {
      if (cameraDiscardRef.current) {
        cameraDiscardRef.current = false;
        cameraChunksRef.current = [];
        return;
      }

      const videoBlob = new Blob(cameraChunksRef.current, { type: 'video/webm' });

      if (isFileTooLarge(videoBlob)) {
        showToast('Captured video is too large. Try a shorter clip.', 'error');
        return;
      }

      revokePreviewUrl(mediaPreview);
      const previewUrl = createPreviewUrl(videoBlob);
      setMediaPreview(previewUrl);
      setMediaFile(videoBlob);
      setMediaKind('VIDEO');
      setMode('MEDIA');
      showToast('Video captured.', 'success');
      closeCamera();
    };

    setRecordingSeconds(0);
    recorder.start();
    setIsRecordingCamera(true);
  }

  function stopCameraVideoRecording() {
    cameraRecorderRef.current?.stop();
    setIsRecordingCamera(false);
    setRecordingSeconds(0);
  }

  async function startVoiceRecordingForPost() {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);

      mediaRecorderRef.current = recorder;
      audioChunksRef.current = [];

      recorder.ondataavailable = (event) => {
        audioChunksRef.current.push(event.data);
      };

      recorder.onstop = () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });

        if (isFileTooLarge(audioBlob)) {
          showToast('Recorded audio is too large. Try again with a shorter clip.', 'error');
          stream.getTracks().forEach((track) => track.stop());
          return;
        }

        revokePreviewUrl(mediaPreview);
        const previewUrl = createPreviewUrl(audioBlob);
        setMediaPreview(previewUrl);
        setMediaFile(audioBlob);
        setMediaKind('VOICE');
        setMode('VOICE');
        stream.getTracks().forEach((track) => track.stop());
      };

      setRecordingSeconds(0);
      recorder.start();
      setIsRecordingPost(true);
    } catch {
      showToast('Unable to access microphone. Allow permission and try again.', 'error');
    }
  }

  function stopVoiceRecordingForPost() {
    mediaRecorderRef.current?.stop();
    setIsRecordingPost(false);
    setRecordingSeconds(0);
  }

  async function startVoiceRecordingForEdit() {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);

      mediaRecorderRef.current = recorder;
      audioChunksRef.current = [];

      recorder.ondataavailable = (event) => {
        audioChunksRef.current.push(event.data);
      };

      recorder.onstop = () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });

        if (isFileTooLarge(audioBlob)) {
          showToast('Recorded audio is too large. Try again with a shorter clip.', 'error');
          stream.getTracks().forEach((track) => track.stop());
          return;
        }

        revokePreviewUrl(editMediaPreview);
        const previewUrl = createPreviewUrl(audioBlob);
        setEditMediaPreview(previewUrl);
        setEditMediaFile(audioBlob);
        setEditMediaKind('VOICE');
        stream.getTracks().forEach((track) => track.stop());
      };

      setRecordingSeconds(0);
      recorder.start();
      setIsRecordingEdit(true);
    } catch {
      showToast('Unable to access microphone. Allow permission and try again.', 'error');
    }
  }

  function stopVoiceRecordingForEdit() {
    mediaRecorderRef.current?.stop();
    setIsRecordingEdit(false);
    setRecordingSeconds(0);
  }

  async function resolveMediaUrl(
    file: File | Blob | null,
    value: string | null,
    type: string
  ): Promise<string | null> {
    if (file) {
      const upload = await uploadMediaAsset({
        file,
        type: type === 'VIDEO' ? 'VIDEO' : type === 'VOICE' ? 'VOICE' : 'IMAGE',
      });

      return upload.url;
    }

    if (!value) return null;
    if (value.startsWith('blob:') || value.startsWith('data:')) {
      throw new Error('Local media must be uploaded before saving.');
    }

    return value;
  }

  async function publishPost() {
    const content = draft.trim();

    if (!content && !mediaPreview) {
      showToast('Add text, media, or voice before publishing.', 'error');
      return;
    }

    setLoading(true);
    setUploadingMedia(true);

    const finalType =
      mode === 'VOICE'
        ? 'VOICE'
        : mode === 'MEDIA' && mediaKind === 'VIDEO'
        ? 'VIDEO'
        : mode === 'MEDIA'
        ? 'IMAGE'
        : mode;

    const optimisticId = `optimistic-post-${crypto.randomUUID()}`;
    const optimisticCreatedAt = new Date().toISOString();
    const optimisticExpiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();
    const optimisticPreview = mediaPreview;
    const previousPosts = posts;
    const optimisticPost: Post = {
      id: optimisticId,
      clerkUserId: user?.id,
      content,
      imageUrl: optimisticPreview,
      type: finalType,
      visibility,
      createdAt: optimisticCreatedAt,
      expiresAt: optimisticExpiresAt,
      authorName: displayName,
      authorUsername: user?.username || null,
      likes: 0,
      dislikes: 0,
      comments: 0,
      voiceComments: 0,
      shares: 0,
      archived: false,
      reactions: [],
      dislikesData: [],
      commentsData: [],
    };

    setPosts((current) => [optimisticPost, ...current]);
    setDraft('');
    setMediaPreview(null);
    setMediaKind(null);
    setMode('TEXT');
    setVisibility('EVERYONE');

    try {
      const finalMediaUrl = await resolveMediaUrl(mediaFile, mediaPreview, finalType);
      const createdPost = await createPost({
        content,
        imageUrl: finalMediaUrl,
        type: finalType,
        visibility,
      });
      setPosts((current) =>
        current.map((post) => (post.id === optimisticId ? createdPost : post))
      );
      revokePreviewUrl(optimisticPreview);
      setMediaFile(null);
      await queryClient.invalidateQueries({ queryKey: ['posts'] });
      showToast('Pulse published.', 'success');
    } catch (error) {
      setPosts(previousPosts);
      setDraft(content);
      setMediaPreview(optimisticPreview);
      setMediaKind(mediaKind);
      setMode(mode);
      setVisibility(visibility);
      showToast(
        error instanceof Error ? error.message : 'Could not publish this pulse.',
        'error'
      );
    } finally {
      setUploadingMedia(false);
      setLoading(false);
    }
  }

  async function archivePost(postId: string) {
    setPosts((current) =>
      current.map((post) =>
        post.id === postId ? { ...post, archived: !post.archived } : post
      )
    );

    try {
      await archivePostRequest(postId);
      showToast('Archive updated.', 'success');
      await queryClient.invalidateQueries({ queryKey: ['posts'] });
    } catch {
      showToast('Could not update archive.', 'error');
      await loadPosts();
    }
  }

  async function deletePost(postId: string) {
    const previousPosts = posts;
    setPosts((current) => current.filter((post) => post.id !== postId));

    try {
      await deletePostRequest(postId);
      setDeleteTarget(null);
      showToast('Pulse deleted.', 'success');
      await queryClient.invalidateQueries({ queryKey: ['posts'] });
    } catch {
      setPosts(previousPosts);
      showToast('Could not delete this pulse.', 'error');
    }
  }

  function startEdit(post: Post) {
    setEditingPostId(post.id);
    setEditDraft(post.content || '');
    setEditMediaPreview(post.imageUrl || null);
    setEditMediaFile(null);
    setEditMediaKind(
      post.type === 'VOICE'
        ? 'VOICE'
        : post.type === 'VIDEO'
        ? 'VIDEO'
        : post.imageUrl
        ? 'IMAGE'
        : null
    );
  }

  function cancelEdit() {
    revokePreviewUrl(editMediaPreview);
    setEditingPostId(null);
    setEditDraft('');
    setEditMediaPreview(null);
    setEditMediaFile(null);
    setEditMediaKind(null);
  }

  async function saveEdit(postId: string) {
    const nextType = editMediaKind || 'TEXT';
    setUploadingMedia(true);

    try {
      const finalMediaUrl = await resolveMediaUrl(editMediaFile, editMediaPreview, nextType);
      const updatedPost = await editPost({
        postId,
        content: editDraft,
        imageUrl: finalMediaUrl,
        type: nextType,
      });
      setPosts((current) =>
        current.map((post) => (post.id === postId ? updatedPost : post))
      );
      await queryClient.invalidateQueries({ queryKey: ['posts'] });
      setEditingPostId(null);
      setEditDraft('');
      setEditMediaPreview(null);
      setEditMediaKind(null);
      showToast('Pulse updated.', 'success');
    } catch {
      showToast('Could not update this pulse.', 'error');
    } finally {
      setUploadingMedia(false);
    }
  }

  function getTimeLeft(expiresAt: string, archived: boolean) {
    if (archived) return 'Saved forever';

    const diff = new Date(expiresAt).getTime() - now;
    if (diff <= 0) return 'Expired';

    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor((diff / (1000 * 60)) % 60);

    return `${hours}h ${minutes}m left`;
  }

  function scrollStories(direction: 'left' | 'right') {
    storiesRef.current?.scrollBy({
      left: direction === 'left' ? -220 : 220,
      behavior: 'smooth',
    });
  }

  function resharePost(post: Post) {
    setDraft(`Resharing ${post.authorName}'s pulse:\n\n${post.content}`);
    setMediaPreview(post.imageUrl || null);
    setMediaKind(
      post.type === 'VOICE'
        ? 'VOICE'
        : post.type === 'VIDEO'
        ? 'VIDEO'
        : post.imageUrl
        ? 'IMAGE'
        : null
    );
    setMode(post.type === 'VOICE' ? 'VOICE' : post.imageUrl ? 'MEDIA' : 'TEXT');
    setPosts((current) =>
      current.map((item) =>
        item.id === post.id ? { ...item, shares: (item.shares || 0) + 1 } : item
      )
    );
    showToast('Share draft is ready.', 'success');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function reactToPost(postId: string, action: 'LIKE' | 'DISLIKE') {
    const previousPosts = posts;
    setPosts((current) =>
      current.map((post) => {
        if (post.id !== postId) return post;

        const reactions = post.reactions || [];
        const dislikesData = post.dislikesData || [];
        const hasLiked = reactions.some((reaction) => reaction.clerkUserId === user?.id);
        const hasDisliked = dislikesData.some((reaction) => reaction.clerkUserId === user?.id);

        if (action === 'LIKE') {
          return {
            ...post,
            likes: post.likes + (hasLiked ? -1 : 1),
            dislikes: hasDisliked ? Math.max((post.dislikes || 0) - 1, 0) : post.dislikes || 0,
            reactions: hasLiked
              ? reactions.filter((reaction) => reaction.clerkUserId !== user?.id)
              : [...reactions, { clerkUserId: user?.id || 'optimistic' }],
            dislikesData: dislikesData.filter((reaction) => reaction.clerkUserId !== user?.id),
          };
        }

        return {
          ...post,
          likes: hasLiked ? Math.max(post.likes - 1, 0) : post.likes,
          dislikes: (post.dislikes || 0) + (hasDisliked ? -1 : 1),
          reactions: reactions.filter((reaction) => reaction.clerkUserId !== user?.id),
          dislikesData: hasDisliked
            ? dislikesData.filter((reaction) => reaction.clerkUserId !== user?.id)
            : [...dislikesData, { clerkUserId: user?.id || 'optimistic' }],
        };
      })
    );

    try {
      await reactToPostRequest(postId, action);
      await queryClient.invalidateQueries({ queryKey: ['posts'] });
    } catch {
      setPosts(previousPosts);
      showToast('Reaction did not save.', 'error');
    }
  }

  async function addComment(postId: string, parentId?: string) {
    const key = parentId || postId;
    const content = (commentDrafts[key] || '').trim();
    const voiceUrl = commentVoiceDrafts[key] || null;

    if (!content && !voiceUrl) {
      showToast('Add text or voice before posting a comment.', 'error');
      return;
    }

    const previousPosts = posts;
    const optimisticComment: CommentItem = {
      id: `optimistic-${crypto.randomUUID()}`,
      postId,
      parentId: parentId || null,
      clerkUserId: user?.id || 'optimistic',
      userName: displayName,
      type: voiceUrl ? 'VOICE' : 'TEXT',
      content,
      voiceUrl,
      createdAt: new Date().toISOString(),
      replies: [],
    };

    setPosts((current) =>
      current.map((post) => {
        if (post.id !== postId) return post;

        if (parentId) {
          return {
            ...post,
            comments: post.comments + 1,
            voiceComments: voiceUrl ? post.voiceComments + 1 : post.voiceComments,
            commentsData: (post.commentsData || []).map((comment) =>
              comment.id === parentId
                ? {
                    ...comment,
                    replies: [...(comment.replies || []), optimisticComment],
                  }
                : comment
            ),
          };
        }

        return {
          ...post,
          comments: post.comments + 1,
          voiceComments: voiceUrl ? post.voiceComments + 1 : post.voiceComments,
          commentsData: [...(post.commentsData || []), optimisticComment],
        };
      })
    );

    setCommentDrafts((current) => ({ ...current, [key]: '' }));
    setCommentVoiceDrafts((current) => {
      const next = { ...current };
      delete next[key];
      return next;
    });
    setOpenCommentsPostId(postId);

    try {
      await addCommentRequest({
        postId,
        parentId,
        content,
        voiceUrl,
        type: voiceUrl ? 'VOICE' : 'TEXT',
      });
      showToast(parentId ? 'Reply posted.' : 'Comment posted.', 'success');
      await queryClient.invalidateQueries({ queryKey: ['posts'] });
    } catch {
      setPosts(previousPosts);
      showToast('Could not post comment.', 'error');
    }
  }

  async function startVoiceComment(key: string) {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);

      commentMediaRecorderRef.current = recorder;
      commentAudioChunksRef.current = [];

      recorder.ondataavailable = (event) => {
        commentAudioChunksRef.current.push(event.data);
      };

      recorder.onstop = () => {
        const audioBlob = new Blob(commentAudioChunksRef.current, { type: 'audio/webm' });
        const reader = new FileReader();

        reader.onload = () => {
          setCommentVoiceDrafts((current) => ({
            ...current,
            [key]: String(reader.result),
          }));
        };

        reader.readAsDataURL(audioBlob);
        stream.getTracks().forEach((track) => track.stop());
      };

      setRecordingSeconds(0);
      recorder.start();
      setRecordingCommentKey(key);
    } catch {
      showToast('Unable to access microphone. Allow permission and try again.', 'error');
    }
  }

  function stopVoiceComment() {
    commentMediaRecorderRef.current?.stop();
    setRecordingCommentKey(null);
    setRecordingSeconds(0);
  }

  function cancelVoiceComment() {
    setRecordingCommentKey(null);
    setRecordingSeconds(0);

    commentAudioChunksRef.current = [];

    if (commentMediaRecorderRef.current?.stream) {
      commentMediaRecorderRef.current.stream
        .getTracks()
        .forEach((track) => track.stop());
    }
  }

  function removeVoiceDraft(key: string) {
    setCommentVoiceDrafts((current) => {
      const next = { ...current };
      delete next[key];
      return next;
    });
  }

  function startCommentEdit(comment: CommentItem) {
    setEditingCommentId(comment.id);
    setEditCommentDraft(comment.content || '');
    setEditCommentVoiceUrl(comment.voiceUrl || null);
    removeVoiceDraft(comment.id);
  }

  function cancelCommentEdit(commentId: string) {
    setEditingCommentId(null);
    setEditCommentDraft('');
    setEditCommentVoiceUrl(null);
    removeVoiceDraft(commentId);
  }

  async function saveCommentEdit(comment: CommentItem) {
    const replacementVoice = commentVoiceDrafts[comment.id];
    const nextVoiceUrl = replacementVoice === undefined ? editCommentVoiceUrl : replacementVoice;
    const content = editCommentDraft.trim();

    if (!content && !nextVoiceUrl) {
      showToast('Edited comment needs text or voice.', 'error');
      return;
    }

    try {
      await editComment({
        commentId: comment.id,
        content,
        voiceUrl: nextVoiceUrl,
        type: nextVoiceUrl ? 'VOICE' : 'TEXT',
      });
      cancelCommentEdit(comment.id);
      showToast('Comment updated.', 'success');
      await loadPosts();
    } catch {
      showToast('Could not update comment.', 'error');
    }
  }

  async function deleteComment(commentId: string) {
    try {
      await deleteCommentRequest(commentId);
      if (editingCommentId === commentId) {
        cancelCommentEdit(commentId);
      }
      showToast('Comment deleted.', 'success');
      await loadPosts();
    } catch {
      showToast('Could not delete comment.', 'error');
    }
  }

  async function createFriend() {
    const username = friendUsernameDraft.trim().replace(/^@/, '').toLowerCase();

    if (!username) {
      showToast('Search or enter a real username to follow.', 'error');
      return;
    }

    try {
      await updateFollow(username, 'FOLLOW');
      setFriendNameDraft('');
      setFriendUsernameDraft('');
      await queryClient.invalidateQueries({ queryKey: ['following'] });
      showToast(`@${username} followed.`, 'success');
    } catch {
      showToast('Could not follow that user yet.', 'error');
    }
  }

  async function followUser(friend: Friend) {
    try {
      await updateFollow(friend.username, 'FOLLOW');
      setFriendNameDraft('');
      setFriendUsernameDraft('');
      await queryClient.invalidateQueries({ queryKey: ['following'] });
      showToast(`@${friend.username} followed.`, 'success');
    } catch {
      showToast('Could not follow that user yet.', 'error');
    }
  }

  function sendMessage() {
    if (!activeChat || !chatDraft.trim()) return;

    const messageText = chatDraft.trim();
    const chatUsername = activeChat.username;

    setChatDraft('');
    setChatMessages((current) => [
      ...current,
      {
        id: crypto.randomUUID(),
        friendUsername: chatUsername,
        text: messageText,
        mine: true,
        createdAt: new Date().toISOString(),
      },
    ]);

    sendMessageToUser(chatUsername, messageText)
      .then(() => {
        queryClient.invalidateQueries({
          queryKey: ['conversation', chatUsername],
        });
        showToast('Message sent.', 'success');
      })
      .catch(() => {
        showToast('Could not send message.', 'error');
      });
  }

  const topbar = (
    <Topbar
      searchQuery={searchQuery}
      profilePreview={profilePreview}
      displayName={displayName}
      unreadCount={unreadCount}
      onSearchQueryChange={setSearchQuery}
      onCreateClick={() => {
        setMobileTab('CREATE');
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }}
      onNotificationsClick={() => setMobileTab('NOTIFICATIONS')}
      onProfilePhotoClick={() => profileInputRef.current?.click()}
      themeMode={themeMode}
      onThemeModeChange={setThemeMode}
    />
  );

  return (
    <main className={evryTheme.app}>
      <input
        ref={profileInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => handleProfilePhoto(e.target.files?.[0])}
      />
      <input
        ref={coverInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => handleCoverPhoto(e.target.files?.[0])}
      />

      <div className={evryTheme.ambient} />

      {isMobileLayout === false && (
        <VibeDesktopUI
          topbar={topbar}
          sidebar={
            <Sidebar
            mobileTab={mobileTab}
            profilePreview={profilePreview}
            displayName={displayName}
            unreadCount={unreadCount}
            onChangeTab={setMobileTab}
            onProfilePhotoClick={() => profileInputRef.current?.click()}
            onSignOut={async () => {
              await signOut();
              router.push('/');
            }}
          />
          }
          feed={
            <Feed
            mobileTab={mobileTab}
            accountResults={accountSearchQuery.data || []}
            postSearchResults={postSearchQuery.data || []}
            accountSearchActive={accountSearchTerm.length > 1}
            accountSearchLoading={accountSearchQuery.isLoading || postSearchQuery.isLoading}
            userId={user?.id}
            username={user?.username}
            displayName={displayName}
            profilePreview={profilePreview}
            coverPreview={coverPreview}
            storyUsers={storyUsers}
            storiesRef={storiesRef}
            friends={friends}
            userResults={userSearchTerm.length > 1 ? userSearchQuery.data || [] : discoverUsersQuery.data || []}
            activeChat={activeChat}
            chatMessages={evryStore.messages}
            chatDraft={chatDraft}
            notifications={evryStore.notifications}
            unreadCount={unreadCount}
            notificationsLoading={notificationsLoading}
            bookmarkedPosts={evryStore.bookmarks}
            profilePosts={profilePosts}
            postsLoading={postsLoading}
            postsError={postsQuery.isError}
            rankedPosts={rankedPosts}
            draft={draft}
            mode={mode}
            visibility={visibility}
            mediaPreview={mediaPreview}
            mediaKind={mediaKind}
            loading={loading}
            uploadingMedia={uploadingMedia}
            isRecordingPost={isRecordingPost}
            recordingSeconds={recordingSeconds}
            fileInputRef={fileInputRef}
            editFileInputRef={editFileInputRef}
            editingPostId={editingPostId}
            editDraft={editDraft}
            editMediaPreview={editMediaPreview}
            editMediaKind={editMediaKind}
            isRecordingEdit={isRecordingEdit}
            openCommentsPostId={openCommentsPostId}
            commentDrafts={commentDrafts}
            commentVoiceDrafts={commentVoiceDrafts}
            recordingCommentKey={recordingCommentKey}
            editingCommentId={editingCommentId}
            editCommentDraft={editCommentDraft}
            editCommentVoiceUrl={editCommentVoiceUrl}
            getTimeLeft={getTimeLeft}
            feedView={feedView}
            isFetchingMore={isFetchingMore}
            hasMorePosts={hasMorePosts}
            onFeedViewChange={setFeedView}
            onMobileTabChange={setMobileTab}
            onProfilePhotoClick={() => profileInputRef.current?.click()}
            onCoverPhotoClick={() => coverInputRef.current?.click()}
            onScrollStories={scrollStories}
            onOpenStory={setActiveStoryIndex}
            loadMoreRef={loadMoreRef}
            onFollowUser={followUser}
            onActiveChatChange={setActiveChat}
            onChatDraftChange={setChatDraft}
            onSendMessage={sendMessage}
            onMarkNotificationsRead={markAllRead}
            onDraftChange={setDraft}
            onModeChange={chooseMode}
            onVisibilityChange={setVisibility}
            onFileChange={handleFile}
            onEditFileChange={handleEditFile}
            onOpenCamera={() => openCamera()}
            onStartVoice={startVoiceRecordingForPost}
            onStopVoice={stopVoiceRecordingForPost}
            onClearComposer={clearComposer}
            onClearMedia={() => {
              revokePreviewUrl(mediaPreview);
              setMediaPreview(null);
              setMediaFile(null);
              setMediaKind(null);
              setMode('TEXT');
            }}
            onPublish={publishPost}
            onEditMediaClick={() => editFileInputRef.current?.click()}
            onEditDraftChange={setEditDraft}
            onEditMediaPreviewChange={setEditMediaPreview}
            onEditMediaKindChange={setEditMediaKind}
            onStartVoiceRecordingForEdit={startVoiceRecordingForEdit}
            onStopVoiceRecordingForEdit={stopVoiceRecordingForEdit}
            onSaveEdit={saveEdit}
            onCancelEdit={cancelEdit}
            onReactToPost={reactToPost}
            onOpenCommentsPostIdChange={setOpenCommentsPostId}
            onStartVoiceComment={startVoiceComment}
            onStartEdit={startEdit}
            onArchivePost={archivePost}
            onDeleteTargetChange={setDeleteTarget}
            onReshare={resharePost}
            onCommentDraftsChange={setCommentDrafts}
            onEditCommentDraftChange={setEditCommentDraft}
            onAddComment={addComment}
            onStopVoiceComment={stopVoiceComment}
            onCancelVoiceComment={cancelVoiceComment}
            onRemoveVoiceDraft={removeVoiceDraft}
            onStartCommentEdit={startCommentEdit}
            onSaveCommentEdit={saveCommentEdit}
            onCancelCommentEdit={cancelCommentEdit}
            onDeleteComment={deleteComment}
            />
          }
          rightRail={
            <RightRail
            trendingTerms={evryStore.trending}
            friends={friends}
            friendNameDraft={friendNameDraft}
            friendUsernameDraft={friendUsernameDraft}
            activeChat={activeChat}
            chatMessages={evryStore.messages}
            chatDraft={chatDraft}
            notifications={evryStore.notifications}
            unreadCount={unreadCount}
            notificationsLoading={notificationsLoading}
            onMarkNotificationsRead={markAllRead}
            onSearchChange={setSearchQuery}
            onFriendNameDraftChange={setFriendNameDraft}
            onFriendUsernameDraftChange={setFriendUsernameDraft}
            onCreateFriend={createFriend}
            onActiveChatChange={setActiveChat}
            onChatDraftChange={setChatDraft}
            onSendMessage={sendMessage}
            />
          }
        />
      )}

      {isMobileLayout === true && (
        <VibePhoneUI
          topbar={topbar}
          mobileTab={mobileTab}
          onChangeTab={setMobileTab}
          feed={
            <Feed
            mobileTab={mobileTab}
            accountResults={accountSearchQuery.data || []}
            postSearchResults={postSearchQuery.data || []}
            accountSearchActive={accountSearchTerm.length > 1}
            accountSearchLoading={accountSearchQuery.isLoading || postSearchQuery.isLoading}
            userId={user?.id}
            username={user?.username}
            displayName={displayName}
            profilePreview={profilePreview}
            coverPreview={coverPreview}
            storyUsers={storyUsers}
            storiesRef={storiesRef}
            friends={friends}
            userResults={userSearchTerm.length > 1 ? userSearchQuery.data || [] : discoverUsersQuery.data || []}
            activeChat={activeChat}
            chatMessages={evryStore.messages}
            chatDraft={chatDraft}
            notifications={evryStore.notifications}
            unreadCount={unreadCount}
            notificationsLoading={notificationsLoading}
            bookmarkedPosts={evryStore.bookmarks}
            profilePosts={profilePosts}
            postsLoading={postsLoading}
            postsError={postsQuery.isError}
            rankedPosts={rankedPosts}
            draft={draft}
            mode={mode}
            visibility={visibility}
            mediaPreview={mediaPreview}
            mediaKind={mediaKind}
            loading={loading}
            uploadingMedia={uploadingMedia}
            isRecordingPost={isRecordingPost}
            recordingSeconds={recordingSeconds}
            fileInputRef={fileInputRef}
            editFileInputRef={editFileInputRef}
            editingPostId={editingPostId}
            editDraft={editDraft}
            editMediaPreview={editMediaPreview}
            editMediaKind={editMediaKind}
            isRecordingEdit={isRecordingEdit}
            openCommentsPostId={openCommentsPostId}
            commentDrafts={commentDrafts}
            commentVoiceDrafts={commentVoiceDrafts}
            recordingCommentKey={recordingCommentKey}
            editingCommentId={editingCommentId}
            editCommentDraft={editCommentDraft}
            editCommentVoiceUrl={editCommentVoiceUrl}
            getTimeLeft={getTimeLeft}
            feedView={feedView}
            isFetchingMore={isFetchingMore}
            hasMorePosts={hasMorePosts}
            onFeedViewChange={setFeedView}
            onMobileTabChange={setMobileTab}
            onProfilePhotoClick={() => profileInputRef.current?.click()}
            onCoverPhotoClick={() => coverInputRef.current?.click()}
            onScrollStories={scrollStories}
            onOpenStory={setActiveStoryIndex}
            loadMoreRef={loadMoreRef}
            onFollowUser={followUser}
            onActiveChatChange={setActiveChat}
            onChatDraftChange={setChatDraft}
            onSendMessage={sendMessage}
            onMarkNotificationsRead={markAllRead}
            onDraftChange={setDraft}
            onModeChange={chooseMode}
            onVisibilityChange={setVisibility}
            onFileChange={handleFile}
            onEditFileChange={handleEditFile}
            onOpenCamera={() => openCamera()}
            onStartVoice={startVoiceRecordingForPost}
            onStopVoice={stopVoiceRecordingForPost}
            onClearComposer={clearComposer}
            onClearMedia={() => {
              revokePreviewUrl(mediaPreview);
              setMediaPreview(null);
              setMediaFile(null);
              setMediaKind(null);
              setMode('TEXT');
            }}
            onPublish={publishPost}
            onEditMediaClick={() => editFileInputRef.current?.click()}
            onEditDraftChange={setEditDraft}
            onEditMediaPreviewChange={setEditMediaPreview}
            onEditMediaKindChange={setEditMediaKind}
            onStartVoiceRecordingForEdit={startVoiceRecordingForEdit}
            onStopVoiceRecordingForEdit={stopVoiceRecordingForEdit}
            onSaveEdit={saveEdit}
            onCancelEdit={cancelEdit}
            onReactToPost={reactToPost}
            onOpenCommentsPostIdChange={setOpenCommentsPostId}
            onStartVoiceComment={startVoiceComment}
            onStartEdit={startEdit}
            onArchivePost={archivePost}
            onDeleteTargetChange={setDeleteTarget}
            onReshare={resharePost}
            onCommentDraftsChange={setCommentDrafts}
            onEditCommentDraftChange={setEditCommentDraft}
            onAddComment={addComment}
            onStopVoiceComment={stopVoiceComment}
            onCancelVoiceComment={cancelVoiceComment}
            onRemoveVoiceDraft={removeVoiceDraft}
            onStartCommentEdit={startCommentEdit}
            onSaveCommentEdit={saveCommentEdit}
            onCancelCommentEdit={cancelCommentEdit}
            onDeleteComment={deleteComment}
            />
          }
        />
      )}

      <div className="fixed right-4 top-4 z-[60] w-[min(360px,calc(100vw-2rem))] space-y-3">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`rounded-[18px] border px-4 py-3 text-sm font-black shadow-2xl backdrop-blur-2xl ${
              toast.tone === 'success'
                ? 'border-emerald-500/30 bg-emerald-500/15 text-emerald-300'
                : toast.tone === 'error'
                ? 'border-red-500/30 bg-red-500/15 text-red-300'
                : 'border-fuchsia-500/30 bg-fuchsia-500/15 text-fuchsia-300'
            }`}
          >
            {toast.text}
          </div>
        ))}
      </div>

      <StoryViewer
        stories={storyUsers}
        activeIndex={activeStoryIndex}
        onActiveIndexChange={setActiveStoryIndex}
      />


      <CameraModal
        open={cameraOpen}
        cameraError={cameraError}
        isRecordingCamera={isRecordingCamera}
        recordingSeconds={recordingSeconds}
        cameraVideoRef={cameraVideoRef}
        onClose={closeCamera}
        onSwitchCamera={switchCamera}
        onCapturePhoto={captureCameraPhoto}
        onStartVideoRecording={startCameraVideoRecording}
        onStopVideoRecording={stopCameraVideoRecording}
        onTryAgain={() => openCamera()}
      />

      <DeletePostModal
        post={deleteTarget}
        onCancel={() => setDeleteTarget(null)}
        onDelete={deletePost}
      />
    </main>
  );
}
