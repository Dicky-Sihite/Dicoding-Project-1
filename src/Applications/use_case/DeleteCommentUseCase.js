class DeleteCommentUseCase {
  constructor({ threadsRepository, commentRepository }) {
    this._threadsRepository = threadsRepository;
    this._commentRepository = commentRepository;
  }

  /**
   * payload: { threadId, commentId, owner }
   */
  async execute({ threadId, commentId, owner }) {
    // pastikan thread ada
    await this._threadsRepository.verifyThreadExist(threadId);

    // pastikan comment ada
    const comment = await this._commentRepository.getCommentById(commentId);
    if (!comment) {
      throw new Error('COMMENT_NOT_FOUND');
    }

    // pastikan comment termasuk dalam thread yang dimaksud (opsional, safety)
    if (comment.thread_id !== threadId) {
      throw new Error('COMMENT_NOT_FOUND');
    }

    // verifikasi owner komentar (akan throw jika bukan owner)
    await this._comment_repository_verifyOwner(commentId, owner);

    // soft delete
    await this._commentRepository.softDeleteComment(commentId);
  }

  // helper to unify verify owner behaviour: prefer repository method if available
  async _comment_repository_verifyOwner(commentId, owner) {
    if (typeof this._commentRepository.verifyCommentOwner === 'function') {
      return this._commentRepository.verifyCommentOwner(commentId, owner);
    }
    // fallback: manual check
    const comment = await this._commentRepository.getCommentById(commentId);
    if (!comment) throw new Error('COMMENT_NOT_FOUND');
    if (comment.owner !== owner) throw new Error('COMMENT_NOT_OWNER');
    return true;
  }
}

module.exports = DeleteCommentUseCase;
