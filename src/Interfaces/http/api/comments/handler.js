class CommentsHandler {
  constructor({ addCommentUseCase, deleteCommentUseCase }) {
    this._addCommentUseCase = addCommentUseCase;
    this._deleteCommentUseCase = deleteCommentUseCase;

    this.postCommentHandler = this.postCommentHandler.bind(this);
    this.deleteCommentHandler = this.deleteCommentHandler.bind(this);
  }

  async postCommentHandler(request, h) {
    try {
      const { id: owner } = request.auth.credentials;
      const { threadId } = request.params;
      const { content } = request.payload || {};

      const addedComment = await this._addCommentUseCase.execute({
        threadId,
        owner,
        content,
      });

      return h.response({
        status: 'success',
        data: { addedComment },
      }).code(201);
    } catch (error) {
      if (error.message === 'THREAD_NOT_FOUND') {
        return h.response({ status: 'fail', message: 'thread not found' }).code(404);
      }
      if ([
        'ADD_COMMENT.INVALID_PAYLOAD',
        'ADD_COMMENT.NOT_CONTAIN_CONTENT',
        'ADD_COMMENT.CONTENT_NOT_A_STRING',
      ].includes(error.message)) {
        return h.response({ status: 'fail', message: 'payload tidak sesuai' }).code(400);
      }
      return h.response({ status: 'error', message: 'terjadi kesalahan pada server' }).code(500);
    }
  }

  async deleteCommentHandler(request, h) {
    try {
      const { id: owner } = request.auth.credentials;
      const { threadId, commentId } = request.params;

      await this._deleteCommentUseCase.execute({ threadId, commentId, owner });

      return h.response({ status: 'success' }).code(200);
    } catch (error) {
      if (error.message === 'THREAD_NOT_FOUND' || error.message === 'COMMENT_NOT_FOUND') {
        return h.response({ status: 'fail', message: error.message === 'THREAD_NOT_FOUND' ? 'thread not found' : 'comment not found' }).code(404);
      }
      if (error.message === 'COMMENT_NOT_OWNER') {
        return h.response({ status: 'fail', message: 'you are not the owner of the comment' }).code(403);
      }
      return h.response({ status: 'error', message: 'terjadi kesalahan pada server' }).code(500);
    }
  }
}

module.exports = CommentsHandler;
