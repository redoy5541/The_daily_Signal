'use client';

import { RecordingStatus } from '@/components/composer/RecordingStatus';
import type { CommentItem, Post } from '@/types/social';

type CommentSectionProps = {
  post: Post;
  currentUserId?: string;
  openCommentsPostId: string | null;
  commentDrafts: Record<string, string>;
  commentVoiceDrafts: Record<string, string>;
  recordingCommentKey: string | null;
  editingCommentId: string | null;
  editCommentDraft: string;
  editCommentVoiceUrl: string | null;
  recordingSeconds: number;
  onCommentDraftsChange: (updater: (current: Record<string, string>) => Record<string, string>) => void;
  onEditCommentDraftChange: (value: string) => void;
  onAddComment: (postId: string, parentId?: string) => void;
  onStartVoiceComment: (key: string) => void;
  onStopVoiceComment: () => void;
  onCancelVoiceComment: () => void;
  onRemoveVoiceDraft: (key: string) => void;
  onStartCommentEdit: (comment: CommentItem) => void;
  onSaveCommentEdit: (comment: CommentItem) => void;
  onCancelCommentEdit: (commentId: string) => void;
  onDeleteComment: (commentId: string) => void;
};

export function CommentSection({
  post,
  currentUserId,
  openCommentsPostId,
  commentDrafts,
  commentVoiceDrafts,
  recordingCommentKey,
  editingCommentId,
  editCommentDraft,
  editCommentVoiceUrl,
  recordingSeconds,
  onCommentDraftsChange,
  onEditCommentDraftChange,
  onAddComment,
  onStartVoiceComment,
  onStopVoiceComment,
  onCancelVoiceComment,
  onRemoveVoiceDraft,
  onStartCommentEdit,
  onSaveCommentEdit,
  onCancelCommentEdit,
  onDeleteComment,
}: CommentSectionProps) {
  if (openCommentsPostId !== post.id) return null;

  return (
    <div className="mt-5 rounded-[22px] border border-black/10 bg-black/[0.03] p-4 dark:border-white/10 dark:bg-white/[0.04]">
          <div className="flex gap-3">
            <input
              value={commentDrafts[post.id] || ''}
              onChange={(e) =>
                onCommentDraftsChange((current) => ({
                  ...current,
                  [post.id]: e.target.value,
                }))
              }
              placeholder="Write a comment..."
              className="min-w-0 flex-1 rounded-full border border-black/10 bg-white px-4 py-3 text-sm outline-none dark:border-white/10 dark:bg-[#070914]"
            />
            {recordingCommentKey === post.id ? (
              <div className="flex items-center gap-2">
                <button
                  onClick={onStopVoiceComment}
                  className="rounded-full bg-red-500 px-4 py-2 text-xs font-black text-white"
                >
                  Stop
                </button>

                <button
                  onClick={onCancelVoiceComment}
                  className="rounded-full border border-red-500/30 px-4 py-2 text-xs font-black text-red-500 transition hover:bg-red-500 hover:text-white"
                >
                  Cancel
                </button>
              </div>
            ) : (
              <button
                onClick={() => onStartVoiceComment(post.id)}
                className="rounded-full border border-black/10 px-4 py-2 text-xs font-black dark:border-white/10"
              >
                🎙
              </button>
            )}
            <button
              onClick={() => onAddComment(post.id)}
              className="rounded-full bg-fuchsia-500 px-4 py-2 text-xs font-black text-white"
            >
              Post
            </button>
          </div>

          {recordingCommentKey === post.id && (
            <RecordingStatus
              label="Recording Comment..."
              seconds={recordingSeconds}
            />
          )}

          {commentVoiceDrafts[post.id] && (
            <div className="mt-3 rounded-[18px] border border-black/10 bg-white/60 p-3 dark:border-white/10 dark:bg-white/5">
              <audio
                src={commentVoiceDrafts[post.id]}
                controls
                className="w-full"
              />

              <div className="mt-3 flex justify-end">
                <button
                  onClick={() => onRemoveVoiceDraft(post.id)}
                  className="rounded-full border border-red-500/30 px-3 py-2 text-xs font-black text-red-500 transition hover:bg-red-500 hover:text-white"
                >
                  Delete Voice
                </button>
              </div>
            </div>
          )}

          <div className="mt-5 space-y-4">
            {(post.commentsData || [])
              .filter((comment) => !comment.parentId)
              .map((comment) => {
                const canManageComment = comment.clerkUserId === currentUserId;
                const isEditingComment = editingCommentId === comment.id;

                return (
                  <div key={comment.id} className="rounded-[18px] bg-white p-4 dark:bg-[#070914]">
                    <div className="flex items-center justify-between gap-3">
                      <p className="text-sm font-black">{comment.userName}</p>
                      {canManageComment && !isEditingComment && (
                        <div className="flex gap-2">
                          <button
                            onClick={() => onStartCommentEdit(comment)}
                            className="rounded-full border border-black/10 px-3 py-1.5 text-xs font-black transition hover:bg-black hover:text-white dark:border-white/10 dark:hover:bg-white dark:hover:text-black"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => onDeleteComment(comment.id)}
                            className="rounded-full border border-red-500/30 px-3 py-1.5 text-xs font-black text-red-500 transition hover:bg-red-500 hover:text-white"
                          >
                            Delete
                          </button>
                        </div>
                      )}
                    </div>

                    {isEditingComment ? (
                      <div className="mt-3 rounded-[18px] border border-fuchsia-500/20 bg-fuchsia-500/5 p-3">
                        <input
                          value={editCommentDraft}
                          onChange={(e) => onEditCommentDraftChange(e.target.value)}
                          placeholder="Edit comment..."
                          className="w-full rounded-full border border-black/10 bg-white px-4 py-2 text-sm outline-none dark:border-white/10 dark:bg-[#070914]"
                        />

                        {editCommentVoiceUrl && !commentVoiceDrafts[comment.id] && (
                          <audio src={editCommentVoiceUrl} controls className="mt-3 w-full" />
                        )}

                        {commentVoiceDrafts[comment.id] && (
                          <div className="mt-3 rounded-[18px] border border-black/10 bg-white/60 p-3 dark:border-white/10 dark:bg-white/5">
                            <audio src={commentVoiceDrafts[comment.id]} controls className="w-full" />
                            <div className="mt-3 flex justify-end">
                              <button
                                onClick={() => onRemoveVoiceDraft(comment.id)}
                                className="rounded-full border border-red-500/30 px-3 py-2 text-xs font-black text-red-500 transition hover:bg-red-500 hover:text-white"
                              >
                                Remove replacement
                              </button>
                            </div>
                          </div>
                        )}

                        {recordingCommentKey === comment.id && (
                          <RecordingStatus
                            label="Recording Replacement..."
                            seconds={recordingSeconds}
                          />
                        )}

                        <div className="mt-3 flex flex-wrap gap-2">
                          {recordingCommentKey === comment.id ? (
                            <>
                              <button
                                onClick={onStopVoiceComment}
                                className="rounded-full bg-red-500 px-3 py-2 text-xs font-black text-white"
                              >
                                Stop
                              </button>
                              <button
                                onClick={onCancelVoiceComment}
                                className="rounded-full border border-red-500/30 px-3 py-2 text-xs font-black text-red-500 transition hover:bg-red-500 hover:text-white"
                              >
                                Cancel voice
                              </button>
                            </>
                          ) : (
                            <button
                              onClick={() => onStartVoiceComment(comment.id)}
                              className="rounded-full border border-black/10 px-3 py-2 text-xs font-black dark:border-white/10"
                            >
                              Replace voice
                            </button>
                          )}
                          <button
                            onClick={() => onSaveCommentEdit(comment)}
                            className="rounded-full bg-fuchsia-500 px-3 py-2 text-xs font-black text-white"
                          >
                            Save
                          </button>
                          <button
                            onClick={() => onCancelCommentEdit(comment.id)}
                            className="rounded-full border border-black/10 px-3 py-2 text-xs font-black dark:border-white/10"
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    ) : (
                      <>
                        {comment.content && (
                          <p className="mt-2 text-sm text-black/70 dark:text-white/70">
                            {comment.content}
                          </p>
                        )}
                        {comment.voiceUrl && (
                          <audio src={comment.voiceUrl} controls className="mt-3 w-full" />
                        )}
                      </>
                    )}

                  <div className="mt-3 flex gap-2">
                    <input
                      value={commentDrafts[comment.id] || ''}
                      onChange={(e) =>
                        onCommentDraftsChange((current) => ({
                          ...current,
                          [comment.id]: e.target.value,
                        }))
                      }
                      placeholder="Reply..."
                      className="min-w-0 flex-1 rounded-full border border-black/10 bg-black/[0.03] px-4 py-2 text-xs outline-none dark:border-white/10 dark:bg-white/[0.04]"
                    />
                    {recordingCommentKey === comment.id ? (
                      <div className="flex items-center gap-2">
                        <button
                          onClick={onStopVoiceComment}
                          className="rounded-full bg-red-500 px-3 py-2 text-xs font-black text-white"
                        >
                          Stop
                        </button>

                        <button
                          onClick={onCancelVoiceComment}
                          className="rounded-full border border-red-500/30 px-3 py-2 text-xs font-black text-red-500 transition hover:bg-red-500 hover:text-white"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={() => onStartVoiceComment(comment.id)}
                        className="rounded-full border border-black/10 px-3 py-2 text-xs font-black dark:border-white/10"
                      >
                        🎙
                      </button>
                    )}
                    <button
                      onClick={() => onAddComment(post.id, comment.id)}
                      className="rounded-full bg-black px-3 py-2 text-xs font-black text-white dark:bg-white dark:text-black"
                    >
                      Reply
                    </button>
                  </div>
                  {recordingCommentKey === comment.id && (
                    <RecordingStatus
                      label="Recording Reply..."
                      seconds={recordingSeconds}
                    />
                  )}
                  {commentVoiceDrafts[comment.id] && (
                    <div className="mt-3 rounded-[18px] border border-black/10 bg-white/60 p-3 dark:border-white/10 dark:bg-white/5">
                      <audio
                        src={commentVoiceDrafts[comment.id]}
                        controls
                        className="w-full"
                      />

                      <div className="mt-3 flex justify-end">
                        <button
                          onClick={() => onRemoveVoiceDraft(comment.id)}
                          className="rounded-full border border-red-500/30 px-3 py-2 text-xs font-black text-red-500 transition hover:bg-red-500 hover:text-white"
                        >
                          Delete Voice
                        </button>
                      </div>
                    </div>
                  )}

                  {(comment.replies || []).length > 0 && (
                    <div className="mt-3 space-y-2 border-l border-fuchsia-500/30 pl-3">
                      {(comment.replies || []).map((reply) => {
                        const canManageReply = reply.clerkUserId === currentUserId;
                        const isEditingReply = editingCommentId === reply.id;

                        return (
                          <div key={reply.id} className="rounded-2xl bg-black/[0.04] p-3 dark:bg-white/[0.05]">
                            <div className="flex items-center justify-between gap-2">
                              <p className="text-xs font-black">{reply.userName}</p>
                              {canManageReply && !isEditingReply && (
                                <div className="flex gap-2">
                                  <button
                                    onClick={() => onStartCommentEdit(reply)}
                                    className="rounded-full border border-black/10 px-2.5 py-1 text-[11px] font-black transition hover:bg-black hover:text-white dark:border-white/10 dark:hover:bg-white dark:hover:text-black"
                                  >
                                    Edit
                                  </button>
                                  <button
                                    onClick={() => onDeleteComment(reply.id)}
                                    className="rounded-full border border-red-500/30 px-2.5 py-1 text-[11px] font-black text-red-500 transition hover:bg-red-500 hover:text-white"
                                  >
                                    Delete
                                  </button>
                                </div>
                              )}
                            </div>

                            {isEditingReply ? (
                              <div className="mt-2 rounded-2xl border border-fuchsia-500/20 bg-fuchsia-500/5 p-3">
                                <input
                                  value={editCommentDraft}
                                  onChange={(e) => onEditCommentDraftChange(e.target.value)}
                                  placeholder="Edit reply..."
                                  className="w-full rounded-full border border-black/10 bg-white px-3 py-2 text-xs outline-none dark:border-white/10 dark:bg-[#070914]"
                                />

                                {editCommentVoiceUrl && !commentVoiceDrafts[reply.id] && (
                                  <audio src={editCommentVoiceUrl} controls className="mt-3 w-full" />
                                )}

                                {commentVoiceDrafts[reply.id] && (
                                  <div className="mt-3 rounded-2xl border border-black/10 bg-white/60 p-3 dark:border-white/10 dark:bg-white/5">
                                    <audio src={commentVoiceDrafts[reply.id]} controls className="w-full" />
                                    <div className="mt-3 flex justify-end">
                                      <button
                                        onClick={() => onRemoveVoiceDraft(reply.id)}
                                        className="rounded-full border border-red-500/30 px-3 py-2 text-xs font-black text-red-500 transition hover:bg-red-500 hover:text-white"
                                      >
                                        Remove replacement
                                      </button>
                                    </div>
                                  </div>
                                )}

                                {recordingCommentKey === reply.id && (
                                  <RecordingStatus
                                    label="Recording Replacement..."
                                    seconds={recordingSeconds}
                                  />
                                )}

                                <div className="mt-3 flex flex-wrap gap-2">
                                  {recordingCommentKey === reply.id ? (
                                    <>
                                      <button
                                        onClick={onStopVoiceComment}
                                        className="rounded-full bg-red-500 px-3 py-2 text-xs font-black text-white"
                                      >
                                        Stop
                                      </button>
                                      <button
                                        onClick={onCancelVoiceComment}
                                        className="rounded-full border border-red-500/30 px-3 py-2 text-xs font-black text-red-500 transition hover:bg-red-500 hover:text-white"
                                      >
                                        Cancel voice
                                      </button>
                                    </>
                                  ) : (
                                    <button
                                      onClick={() => onStartVoiceComment(reply.id)}
                                      className="rounded-full border border-black/10 px-3 py-2 text-xs font-black dark:border-white/10"
                                    >
                                      Replace voice
                                    </button>
                                  )}
                                  <button
                                    onClick={() => onSaveCommentEdit(reply)}
                                    className="rounded-full bg-fuchsia-500 px-3 py-2 text-xs font-black text-white"
                                  >
                                    Save
                                  </button>
                                  <button
                                    onClick={() => onCancelCommentEdit(reply.id)}
                                    className="rounded-full border border-black/10 px-3 py-2 text-xs font-black dark:border-white/10"
                                  >
                                    Cancel
                                  </button>
                                </div>
                              </div>
                            ) : (
                              <>
                                {reply.content && (
                                  <p className="mt-1 text-xs text-black/65 dark:text-white/65">
                                    {reply.content}
                                  </p>
                                )}
                                {reply.voiceUrl && (
                                  <audio src={reply.voiceUrl} controls className="mt-2 w-full" />
                                )}
                              </>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                  </div>
                );
              })}
          </div>
        </div>
  );
}
