'use client';

import { useClerk, useUser } from '@clerk/nextjs';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect, useMemo, useRef, useState } from 'react';
import { ChatPanel } from '@/components/chat/ChatPanel';
import { Composer } from '@/components/composer/Composer';
import { FeedSkeleton } from '@/components/feed/FeedSkeleton';
import { Avatar } from '@/components/layout/Avatar';
import { RightRail } from '@/components/layout/RightRail';
import { Sidebar } from '@/components/layout/Sidebar';
import { CameraModal } from '@/components/modals/CameraModal';
import { DeleteModal } from '@/components/modals/DeleteModal';
import { PostCard } from '@/components/post/PostCard';
import {
  addComment as addCommentRequest,
  deleteComment as deleteCommentRequest,
  editComment,
} from '@/lib/api/comments';
import { uploadMediaAsset } from '@/lib/api/media';
import { saveFriends, saveMessages } from '@/lib/api/messages';
import {
  archivePost as archivePostRequest,
  createPost,
  deletePost as deletePostRequest,
  editPost,
  listPosts,
  reactToPost as reactToPostRequest,
} from '@/lib/api/posts';
import {
  getSavedCoverPhoto,
  getSavedFriends,
  getSavedMessages,
  getSavedProfilePhoto,
} from '@/lib/evry-storage';
import { rankPosts } from '@/lib/feed/ranking';
import type {
  ChatMessage,
  CommentItem,
  ComposerMode,
  Friend,
  MediaKind,
  MobileTab,
  Post,
  ToastMessage,
  Visibility,
} from '@/types/social';

export default function HomeClient() {
  const { user } = useUser();
  const { signOut } = useClerk();
  const queryClient = useQueryClient();

  const [posts, setPosts] = useState<Post[]>([]);
  const [draft, setDraft] = useState('');
  const [mode, setMode] = useState<ComposerMode>('TEXT');
  const [visibility, setVisibility] = useState<Visibility>('EVERYONE');
  const [mediaPreview, setMediaPreview] = useState<string | null>(null);
  const [mediaKind, setMediaKind] = useState<MediaKind>(null);
  const [loading, setLoading] = useState(false);

  const [profilePreview, setProfilePreview] = useState<string | null>(null);
  const [coverPreview, setCoverPreview] = useState<string | null>(null);
  const [editingPostId, setEditingPostId] = useState<string | null>(null);
  const [editDraft, setEditDraft] = useState('');
  const [editMediaPreview, setEditMediaPreview] = useState<string | null>(null);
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
  const [now, setNow] = useState(() => Date.now());
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const [cameraOpen, setCameraOpen] = useState(false);
  const [cameraFacingMode, setCameraFacingMode] = useState<'user' | 'environment'>('user');
  const [cameraError, setCameraError] = useState('');
  const [isRecordingCamera, setIsRecordingCamera] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [mobileTab, setMobileTab] = useState<MobileTab>('HOME');
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const postsQuery = useQuery({
    queryKey: ['posts'],
    queryFn: listPosts,
  });

  const postsLoading = postsQuery.isLoading && posts.length === 0;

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
    return user?.firstName || user?.username || 'EVRY User';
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
    return [
      { name: displayName, avatar: 'E' },
      ...friends.map((friend) => ({
        name: friend.name,
        avatar: friend.avatar,
      })),
    ];
  }, [displayName, friends]);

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

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 60000);
    return () => window.clearInterval(timer);
  }, []);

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
    Promise.resolve().then(() => {
      setProfilePreview(getSavedProfilePhoto());
      setCoverPreview(getSavedCoverPhoto());
      setFriends(getSavedFriends());
      setChatMessages(getSavedMessages());
    });
  }, []);

  useEffect(() => {
    if (postsQuery.data) {
      const syncTimer = window.setTimeout(() => {
        setPosts(postsQuery.data || []);
      }, 0);

      return () => window.clearTimeout(syncTimer);
    }
  }, [postsQuery.data]);

  function showToast(text: string, tone: ToastMessage['tone'] = 'info') {
    const id = crypto.randomUUID();
    setToasts((current) => [...current, { id, text, tone }]);
    window.setTimeout(() => {
      setToasts((current) => current.filter((toast) => toast.id !== id));
    }, 3200);
  }

  async function loadPosts() {
    try {
      const data = await queryClient.fetchQuery({
        queryKey: ['posts'],
        queryFn: listPosts,
      });
      setPosts(data);
    } catch {
      showToast('Could not refresh posts.', 'error');
    }
  }

  function chooseMode(nextMode: ComposerMode) {
    setMode(nextMode);
  }

  function clearComposer() {
    setDraft('');
    setMediaPreview(null);
    setMediaKind(null);
    setMode('TEXT');
    setVisibility('EVERYONE');
  }

  function handleFile(file: File | undefined) {
    if (!file) return;

    const reader = new FileReader();

    reader.onload = () => {
      setMediaPreview(String(reader.result));
      setMediaKind(file.type.startsWith('video') ? 'VIDEO' : 'IMAGE');
      setMode('MEDIA');
      showToast('Media ready to post.', 'success');
    };

    reader.readAsDataURL(file);
  }

  function handleEditFile(file: File | undefined) {
    if (!file) return;

    const reader = new FileReader();

    reader.onload = () => {
      setEditMediaPreview(String(reader.result));
      setEditMediaKind(file.type.startsWith('video') ? 'VIDEO' : 'IMAGE');
      showToast('Replacement media ready.', 'success');
    };

    reader.readAsDataURL(file);
  }

  function handleProfilePhoto(file: File | undefined) {
    if (!file) return;

    const reader = new FileReader();

    reader.onload = () => {
      const image = String(reader.result);
      const expires = Date.now() + 24 * 60 * 60 * 1000;

      localStorage.setItem('evry_profile_photo', image);
      localStorage.setItem('evry_profile_photo_expires', String(expires));
      setProfilePreview(image);
      showToast('Profile photo will stay live for 24 hours.', 'success');
    };

    reader.readAsDataURL(file);
  }

  function handleCoverPhoto(file: File | undefined) {
    if (!file) return;

    const reader = new FileReader();

    reader.onload = () => {
      const image = String(reader.result);

      localStorage.setItem('evry_cover_photo', image);
      setCoverPreview(image);
      showToast('Cover photo updated.', 'success');
    };

    reader.readAsDataURL(file);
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
    setMediaPreview(canvas.toDataURL('image/jpeg', 0.92));
    setMediaKind('IMAGE');
    setMode('MEDIA');
    showToast('Photo captured.', 'success');
    closeCamera();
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
      const reader = new FileReader();

      reader.onload = () => {
        setMediaPreview(String(reader.result));
        setMediaKind('VIDEO');
        setMode('MEDIA');
        showToast('Video captured.', 'success');
        closeCamera();
      };

      reader.readAsDataURL(videoBlob);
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
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    const recorder = new MediaRecorder(stream);

    mediaRecorderRef.current = recorder;
    audioChunksRef.current = [];

    recorder.ondataavailable = (event) => {
      audioChunksRef.current.push(event.data);
    };

    recorder.onstop = () => {
      const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
      const reader = new FileReader();

      reader.onload = () => {
        setMediaPreview(String(reader.result));
        setMediaKind('VOICE');
        setMode('VOICE');
      };

      reader.readAsDataURL(audioBlob);
      stream.getTracks().forEach((track) => track.stop());
    };

    setRecordingSeconds(0);
    recorder.start();
    setIsRecordingPost(true);
  }

  function stopVoiceRecordingForPost() {
    mediaRecorderRef.current?.stop();
    setIsRecordingPost(false);
    setRecordingSeconds(0);
  }

  async function startVoiceRecordingForEdit() {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    const recorder = new MediaRecorder(stream);

    mediaRecorderRef.current = recorder;
    audioChunksRef.current = [];

    recorder.ondataavailable = (event) => {
      audioChunksRef.current.push(event.data);
    };

    recorder.onstop = () => {
      const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
      const reader = new FileReader();

      reader.onload = () => {
        setEditMediaPreview(String(reader.result));
        setEditMediaKind('VOICE');
      };

      reader.readAsDataURL(audioBlob);
      stream.getTracks().forEach((track) => track.stop());
    };

    setRecordingSeconds(0);
    recorder.start();
    setIsRecordingEdit(true);
  }

  function stopVoiceRecordingForEdit() {
    mediaRecorderRef.current?.stop();
    setIsRecordingEdit(false);
    setRecordingSeconds(0);
  }

  async function resolveMediaUrl(
    value: string | null,
    type: string
  ): Promise<string | null> {
    if (!value?.startsWith('data:')) return value;

    try {
      const upload = await uploadMediaAsset({
        dataUrl: value,
        type: type === 'VIDEO' ? 'VIDEO' : type === 'VOICE' ? 'VOICE' : 'IMAGE',
      });

      return upload.url;
    } catch {
      showToast('Cloudinary upload is not configured yet; keeping local media for now.', 'info');
      return value;
    }
  }

  async function publishPost() {
    if (!draft.trim() && !mediaPreview) {
      showToast('Add text, media, or voice before publishing.', 'error');
      return;
    }

    setLoading(true);

    const finalType =
      mode === 'VOICE'
        ? 'VOICE'
        : mode === 'MEDIA' && mediaKind === 'VIDEO'
        ? 'VIDEO'
        : mode === 'MEDIA'
        ? 'IMAGE'
        : mode;
    const finalMediaUrl = await resolveMediaUrl(mediaPreview, finalType);

    try {
      const createdPost = await createPost({
        content: draft,
        imageUrl: finalMediaUrl,
        type: finalType,
        visibility,
      });
      setPosts((current) => [createdPost, ...current]);
      queryClient.setQueryData<Post[]>(['posts'], (current = []) => [
        createdPost,
        ...current,
      ]);
      clearComposer();
      showToast('Pulse published.', 'success');
    } catch {
      showToast('Could not publish this pulse.', 'error');
    }

    setLoading(false);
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
      queryClient.setQueryData<Post[]>(['posts'], (current = []) =>
        current.filter((post) => post.id !== postId)
      );
    } catch {
      setPosts(previousPosts);
      showToast('Could not delete this pulse.', 'error');
    }
  }

  function startEdit(post: Post) {
    setEditingPostId(post.id);
    setEditDraft(post.content || '');
    setEditMediaPreview(post.imageUrl || null);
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
    setEditingPostId(null);
    setEditMediaPreview(null);
    setEditMediaKind(null);
  }

  async function saveEdit(postId: string) {
    const nextType = editMediaKind || 'TEXT';
    const finalMediaUrl = await resolveMediaUrl(editMediaPreview, nextType);

    try {
      const updatedPost = await editPost({
        postId,
        content: editDraft,
        imageUrl: finalMediaUrl,
        type: nextType,
      });
      setPosts((current) =>
        current.map((post) => (post.id === postId ? updatedPost : post))
      );
      queryClient.setQueryData<Post[]>(['posts'], (current = []) =>
        current.map((post) => (post.id === postId ? updatedPost : post))
      );
      setEditingPostId(null);
      setEditDraft('');
      setEditMediaPreview(null);
      setEditMediaKind(null);
      showToast('Pulse updated.', 'success');
    } catch {
      showToast('Could not update this pulse.', 'error');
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
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function reactToPost(postId: string, action: 'LIKE' | 'DISLIKE') {
    setPosts((current) =>
      current.map((post) => {
        if (post.id !== postId) return post;

        if (action === 'LIKE') {
          return { ...post, likes: post.likes + 1 };
        }

        return { ...post, dislikes: (post.dislikes || 0) + 1 };
      })
    );

    try {
      await reactToPostRequest(postId, action);
      await loadPosts();
    } catch {
      showToast('Reaction did not save.', 'error');
      await loadPosts();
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

    try {
      await addCommentRequest({
        postId,
        parentId,
        content,
        voiceUrl,
        type: voiceUrl ? 'VOICE' : 'TEXT',
      });
      showToast(parentId ? 'Reply posted.' : 'Comment posted.', 'success');
      setCommentDrafts((current) => ({ ...current, [key]: '' }));
      setCommentVoiceDrafts((current) => {
        const next = { ...current };
        delete next[key];
        return next;
      });
      await loadPosts();
      setOpenCommentsPostId(postId);
    } catch {
      showToast('Could not post comment.', 'error');
    }
  }

  async function startVoiceComment(key: string) {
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

  function addFriend(friend: Friend) {
    const exists = friends.some((item) => item.username === friend.username);
    if (exists) return;

    const nextFriends = [...friends, friend];
    setFriends(nextFriends);
    saveFriends(nextFriends);
    showToast(`${friend.name} added to friends.`, 'success');
  }

  function createFriend() {
    const name = friendNameDraft.trim();
    const username = friendUsernameDraft.trim().replace(/^@/, '').toLowerCase();

    if (!name || !username) {
      showToast('Add a friend name and username.', 'error');
      return;
    }

    addFriend({
      name,
      username,
      status: 'Friend',
      avatar: name[0]?.toUpperCase() || 'F',
    });
    setFriendNameDraft('');
    setFriendUsernameDraft('');
  }

  function sendMessage() {
    if (!activeChat || !chatDraft.trim()) return;

    const nextMessages = [
      ...chatMessages,
      {
        id: crypto.randomUUID(),
        friendUsername: activeChat.username,
        text: chatDraft.trim(),
        mine: true,
        createdAt: new Date().toISOString(),
      },
    ];

    setChatMessages(nextMessages);
    saveMessages(nextMessages);
    setChatDraft('');
    showToast('Message sent.', 'success');
  }

  return (
    <main className="min-h-screen bg-[#f7f7fb] text-black transition-colors duration-500 dark:bg-[#050713] dark:text-white">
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

      <div className="fixed inset-0 -z-10 bg-[radial-gradient(circle_at_20%_10%,rgba(217,70,239,0.16),transparent_30%),radial-gradient(circle_at_80%_10%,rgba(37,99,235,0.13),transparent_32%),linear-gradient(135deg,#f7f7fb_0%,#ffffff_45%,#f1f5f9_100%)] dark:bg-[radial-gradient(circle_at_20%_10%,rgba(217,70,239,0.18),transparent_30%),radial-gradient(circle_at_80%_10%,rgba(37,99,235,0.16),transparent_32%),linear-gradient(135deg,#050713_0%,#050713_45%,#070b18_100%)]" />

      <section className="grid min-h-screen w-full xl:grid-cols-[255px_minmax(0,1fr)_390px]">
        <Sidebar
          mobileTab={mobileTab}
          profilePreview={profilePreview}
          displayName={displayName}
          onChangeTab={setMobileTab}
          onProfilePhotoClick={() => profileInputRef.current?.click()}
          onSignOut={() => signOut({ redirectUrl: '/' })}
        />

        <section className="min-w-0 px-4 py-6 md:px-8">
          <div className="mx-auto w-full max-w-[980px]">
            <div className="sticky top-0 z-30 -mx-4 mb-5 border-b border-black/10 bg-[#f7f7fb]/90 px-4 py-3 backdrop-blur-2xl dark:border-white/10 dark:bg-[#050713]/90 md:-mx-8 md:px-8">
              <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                <div>
                  <p className="text-xs font-black uppercase tracking-[0.35em] text-fuchsia-500">
                    EVRY Feed
                  </p>
                  <h2 className="text-2xl font-black">Ranked pulses</h2>
                </div>

                <input
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search people, posts, hashtags..."
                  className="w-full rounded-full border border-black/10 bg-white/80 px-5 py-3 text-sm font-semibold outline-none backdrop-blur-xl placeholder:text-black/35 dark:border-white/10 dark:bg-[#0b1020]/85 dark:placeholder:text-white/35 md:max-w-sm"
                />
              </div>
            </div>

            {mobileTab === 'PROFILE' && (
              <div className="space-y-6">
                <section className="overflow-hidden rounded-[24px] border border-black/10 bg-white/80 shadow-2xl dark:border-white/8 dark:bg-[#0b1020]/90">
                  <button
                    onClick={() => coverInputRef.current?.click()}
                    className="relative block h-56 w-full overflow-hidden bg-gradient-to-br from-fuchsia-500 via-blue-500 to-black text-left"
                  >
                    {coverPreview ? (
                      <img src={coverPreview} alt="Cover" className="h-full w-full object-cover" />
                    ) : (
                      <div className="flex h-full items-center justify-center text-sm font-black uppercase tracking-[0.35em] text-white/80">
                        Add cover photo
                      </div>
                    )}
                  </button>

                  <div className="p-6">
                    <div className="-mt-16 flex flex-wrap items-end gap-4">
                      <Avatar
                        profilePreview={profilePreview}
                        onClick={() => profileInputRef.current?.click()}
                        size="lg"
                      />
                      <div className="pb-2">
                        <h2 className="text-3xl font-black">{displayName}</h2>
                        <p className="text-sm text-black/50 dark:text-white/50">
                          @{user?.username || 'evry'} · posts expire after 24 hours
                        </p>
                      </div>
                    </div>

                    <div className="mt-6 grid gap-3 sm:grid-cols-3">
                      <button
                        onClick={() => profileInputRef.current?.click()}
                        className="rounded-[18px] border border-black/10 px-4 py-3 text-sm font-black transition hover:bg-black hover:text-white dark:border-white/10 dark:hover:bg-white dark:hover:text-black"
                      >
                        Change profile photo
                      </button>
                      <button
                        onClick={() => coverInputRef.current?.click()}
                        className="rounded-[18px] border border-black/10 px-4 py-3 text-sm font-black transition hover:bg-black hover:text-white dark:border-white/10 dark:hover:bg-white dark:hover:text-black"
                      >
                        Change cover
                      </button>
                      <button
                        onClick={() => {
                          setMobileTab('CREATE');
                          window.scrollTo({ top: 0, behavior: 'smooth' });
                        }}
                        className="rounded-[18px] bg-fuchsia-500 px-4 py-3 text-sm font-black text-white"
                      >
                        Create pulse
                      </button>
                    </div>
                  </div>
                </section>

                <section className="rounded-[24px] border border-black/10 bg-white/80 p-6 shadow-2xl dark:border-white/8 dark:bg-[#0b1020]/90">
                  <h3 className="text-2xl font-black">Friends</h3>
                  {friends.length === 0 ? (
                    <p className="mt-3 text-sm text-black/50 dark:text-white/50">
                      Add friends to show them on your profile.
                    </p>
                  ) : (
                    <div className="mt-5 grid gap-3 sm:grid-cols-2">
                      {friends.map((friend) => (
                        <div key={friend.username} className="flex items-center gap-3 rounded-[18px] bg-black/[0.03] p-3 dark:bg-white/[0.04]">
                          <div className="flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br from-fuchsia-500 to-blue-500 font-black text-white">
                            {friend.avatar}
                          </div>
                          <div>
                            <p className="font-black">{friend.name}</p>
                            <p className="text-xs text-black/45 dark:text-white/45">
                              @{friend.username}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </section>

                <section className="rounded-[24px] border border-black/10 bg-white/80 p-6 shadow-2xl dark:border-white/8 dark:bg-[#0b1020]/90">
                  <h3 className="text-2xl font-black">Your 24 hour posts</h3>
                  {profilePosts.length === 0 ? (
                    <p className="mt-3 text-sm text-black/50 dark:text-white/50">
                      You have no active profile posts yet.
                    </p>
                  ) : (
                    <div className="mt-5 grid gap-4 sm:grid-cols-2">
                      {profilePosts.map((post) => (
                        <article key={post.id} className="overflow-hidden rounded-[18px] bg-black/[0.03] dark:bg-white/[0.04]">
                          {post.imageUrl && (
                            post.type === 'VIDEO' || post.imageUrl.startsWith('data:video') ? (
                              <video src={post.imageUrl} controls className="h-48 w-full object-cover" />
                            ) : post.type === 'VOICE' ? (
                              <div className="p-4">
                                <audio src={post.imageUrl} controls className="w-full" />
                              </div>
                            ) : (
                              <img src={post.imageUrl} alt="Profile post" className="h-48 w-full object-cover" />
                            )
                          )}
                          <div className="p-4">
                            <p className="whitespace-pre-wrap text-sm font-semibold">{post.content}</p>
                            <p className="mt-3 text-xs font-black text-fuchsia-500">
                              {getTimeLeft(post.expiresAt, post.archived)}
                            </p>
                          </div>
                        </article>
                      ))}
                    </div>
                  )}
                </section>
              </div>
            )}

            {mobileTab === 'MESSAGES' && (
              <ChatPanel
                variant="full"
                friends={friends}
                activeChat={activeChat}
                chatMessages={chatMessages}
                chatDraft={chatDraft}
                onActiveChatChange={setActiveChat}
                onChatDraftChange={setChatDraft}
                onSendMessage={sendMessage}
              />
            )}

            {mobileTab === 'FRIENDS' && (
              <section className="rounded-[24px] border border-black/10 bg-white/80 p-6 shadow-2xl dark:border-white/8 dark:bg-[#0b1020]/90">
                <h2 className="text-3xl font-black">Friends</h2>
                <div className="mt-6 grid gap-3 sm:grid-cols-[1fr_1fr_auto]">
                  <input
                    value={friendNameDraft}
                    onChange={(e) => setFriendNameDraft(e.target.value)}
                    placeholder="Friend name"
                    className="rounded-full border border-black/10 bg-white px-4 py-3 text-sm outline-none dark:border-white/10 dark:bg-[#070914]"
                  />
                  <input
                    value={friendUsernameDraft}
                    onChange={(e) => setFriendUsernameDraft(e.target.value)}
                    placeholder="@username"
                    className="rounded-full border border-black/10 bg-white px-4 py-3 text-sm outline-none dark:border-white/10 dark:bg-[#070914]"
                  />
                  <button
                    onClick={createFriend}
                    className="rounded-full bg-fuchsia-500 px-5 py-3 text-sm font-black text-white"
                  >
                    Add friend
                  </button>
                </div>

                <div className="mt-6 grid gap-3 sm:grid-cols-2">
                  {friends.length === 0 ? (
                    <p className="text-sm text-black/50 dark:text-white/50">
                      No friends yet.
                    </p>
                  ) : (
                    friends.map((friend) => (
                      <div key={friend.username} className="flex items-center gap-3 rounded-[18px] bg-black/[0.03] p-4 dark:bg-white/[0.04]">
                        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-fuchsia-500 to-blue-500 font-black text-white">
                          {friend.avatar}
                        </div>
                        <div>
                          <p className="font-black">{friend.name}</p>
                          <p className="text-sm text-black/45 dark:text-white/45">@{friend.username}</p>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </section>
            )}

            {(mobileTab === 'HOME' || mobileTab === 'CREATE') && (
              <>
            <Composer
              draft={draft}
              mode={mode}
              visibility={visibility}
              mediaPreview={mediaPreview}
              mediaKind={mediaKind}
              loading={loading}
              isRecordingPost={isRecordingPost}
              recordingSeconds={recordingSeconds}
              fileInputRef={fileInputRef}
              editFileInputRef={editFileInputRef}
              onDraftChange={setDraft}
              onModeChange={chooseMode}
              onVisibilityChange={setVisibility}
              onFileChange={handleFile}
              onEditFileChange={handleEditFile}
              onOpenCamera={() => openCamera()}
              onStartVoice={startVoiceRecordingForPost}
              onStopVoice={stopVoiceRecordingForPost}
              onClear={clearComposer}
              onClearMedia={() => {
                setMediaPreview(null);
                setMediaKind(null);
                setMode('TEXT');
              }}
              onPublish={publishPost}
            />

            {postsLoading ? (
              <FeedSkeleton />
            ) : rankedPosts.length === 0 ? (
              <div className="rounded-[24px] border border-black/10 bg-white/80 p-8 text-center shadow-2xl dark:border-white/8 dark:bg-[#0b1020]/85">
                <p className="text-lg font-black">No pulses found</p>
                <p className="mt-2 text-sm text-black/50 dark:text-white/50">
                  Try a different search or publish the first pulse.
                </p>
              </div>
            ) : (
              <div className="space-y-5">
                {rankedPosts.map((post) => (
                  <PostCard
                    key={post.id}
                    post={post}
                    currentUserId={user?.id}
                    profilePreview={profilePreview}
                    editingPostId={editingPostId}
                    editDraft={editDraft}
                    editMediaPreview={editMediaPreview}
                    editMediaKind={editMediaKind}
                    isRecordingEdit={isRecordingEdit}
                    recordingSeconds={recordingSeconds}
                    openCommentsPostId={openCommentsPostId}
                    commentDrafts={commentDrafts}
                    commentVoiceDrafts={commentVoiceDrafts}
                    recordingCommentKey={recordingCommentKey}
                    editingCommentId={editingCommentId}
                    editCommentDraft={editCommentDraft}
                    editCommentVoiceUrl={editCommentVoiceUrl}
                    getTimeLeft={getTimeLeft}
                    onProfilePhotoClick={() => profileInputRef.current?.click()}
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
                ))}
              </div>
            )}
              </>
            )}
          </div>
        </section>

        <RightRail
          storyUsers={storyUsers}
          storiesRef={storiesRef}
          trendingTerms={trendingTerms}
          friends={friends}
          friendNameDraft={friendNameDraft}
          friendUsernameDraft={friendUsernameDraft}
          activeChat={activeChat}
          chatMessages={chatMessages}
          chatDraft={chatDraft}
          onScrollStories={scrollStories}
          onSearchChange={setSearchQuery}
          onFriendNameDraftChange={setFriendNameDraft}
          onFriendUsernameDraftChange={setFriendUsernameDraft}
          onCreateFriend={createFriend}
          onActiveChatChange={setActiveChat}
          onChatDraftChange={setChatDraft}
          onSendMessage={sendMessage}
        />
      </section>

      <div className="fixed right-4 top-4 z-[60] w-[min(360px,calc(100vw-2rem))] space-y-3">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`rounded-[18px] border px-4 py-3 text-sm font-black shadow-2xl backdrop-blur-2xl ${
              toast.tone === 'success'
                ? 'border-emerald-500/30 bg-emerald-500/15 text-emerald-600 dark:text-emerald-300'
                : toast.tone === 'error'
                ? 'border-red-500/30 bg-red-500/15 text-red-600 dark:text-red-300'
                : 'border-fuchsia-500/30 bg-fuchsia-500/15 text-fuchsia-600 dark:text-fuchsia-300'
            }`}
          >
            {toast.text}
          </div>
        ))}
      </div>

      <button
        onClick={() => {
          setMobileTab('CREATE');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        className="fixed bottom-24 right-5 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-fuchsia-500 text-3xl font-black text-white shadow-[0_0_35px_rgba(217,70,239,0.45)] transition hover:-translate-y-1 xl:hidden"
      >
        +
      </button>

      <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-black/10 bg-white/90 px-3 py-2 backdrop-blur-2xl dark:border-white/10 dark:bg-[#070914]/95 xl:hidden">
        <div className="mx-auto grid max-w-md grid-cols-5 gap-1">
          {[
            ['HOME', '⌂', 'Home'],
            ['FRIENDS', '◎', 'Friends'],
            ['CREATE', '+', 'Create'],
            ['MESSAGES', '☵', 'Messages'],
            ['PROFILE', 'E', 'Profile'],
          ].map(([key, icon, label]) => (
            <button
              key={key}
              onClick={() => {
                setMobileTab(key as 'HOME' | 'FRIENDS' | 'CREATE' | 'MESSAGES' | 'PROFILE');
                if (key === 'CREATE') {
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }
              }}
              className={`rounded-[16px] px-2 py-2 text-center transition ${
                mobileTab === key
                  ? 'bg-fuchsia-500 text-white'
                  : 'text-black/55 dark:text-white/55'
              }`}
            >
              <span className="block text-lg font-black">{icon}</span>
              <span className="block text-[10px] font-black">{label}</span>
            </button>
          ))}
        </div>
      </nav>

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

      <DeleteModal
        post={deleteTarget}
        onCancel={() => setDeleteTarget(null)}
        onDelete={deletePost}
      />
    </main>
  );
}
