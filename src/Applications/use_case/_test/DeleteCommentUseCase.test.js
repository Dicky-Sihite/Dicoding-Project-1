const DeleteCommentUseCase = require('../DeleteCommentUseCase');

describe('DeleteCommentUseCase', () => {
  it('should orchestrate the delete comment action correctly', async () => {
    // Arrange
    const useCasePayload = {
      threadId: 'thread-123',
      commentId: 'comment-123',
      owner: 'user-123',
    };

    const mockthreadsRepository = {
      verifyThreadExist: jest.fn(() => Promise.resolve()),
    };

    const mockCommentRepository = {
      getCommentById: jest.fn(() => Promise.resolve({
        id: 'comment-123',
        thread_id: 'thread-123',
        owner: 'user-123',
      })),
      verifyCommentOwner: jest.fn(() => Promise.resolve()),
      softDeleteComment: jest.fn(() => Promise.resolve()),
    };

    const deleteCommentUseCase = new DeleteCommentUseCase({
      threadsRepository: mockthreadsRepository,
      commentRepository: mockCommentRepository,
    });

    // Action
    await deleteCommentUseCase.execute(useCasePayload);

    // Assert
    expect(mockthreadsRepository.verifyThreadExist).toHaveBeenCalledWith('thread-123');
    expect(mockCommentRepository.getCommentById).toHaveBeenCalledWith('comment-123');
    expect(mockCommentRepository.verifyCommentOwner).toHaveBeenCalledWith('comment-123', 'user-123');
    expect(mockCommentRepository.softDeleteComment).toHaveBeenCalledWith('comment-123');
  });

  it('should throw error when thread does not exist', async () => {
    // Arrange
    const useCasePayload = {
      threadId: 'thread-123',
      commentId: 'comment-123',
      owner: 'user-123',
    };

    const mockthreadsRepository = {
      verifyThreadExist: jest.fn(() => Promise.reject(new Error('THREAD_NOT_FOUND'))),
    };

    const mockCommentRepository = {
      getCommentById: jest.fn(),
      softDeleteComment: jest.fn(),
    };

    const deleteCommentUseCase = new DeleteCommentUseCase({
      threadsRepository: mockthreadsRepository,
      commentRepository: mockCommentRepository,
    });

    // Action & Assert
    await expect(deleteCommentUseCase.execute(useCasePayload))
      .rejects
      .toThrow('THREAD_NOT_FOUND');
  });

  it('should throw error when comment does not exist', async () => {
    // Arrange
    const useCasePayload = {
      threadId: 'thread-123',
      commentId: 'comment-123',
      owner: 'user-123',
    };

    const mockthreadsRepository = {
      verifyThreadExist: jest.fn(() => Promise.resolve()),
    };

    const mockCommentRepository = {
      getCommentById: jest.fn(() => Promise.resolve(null)),
      softDeleteComment: jest.fn(),
    };

    const deleteCommentUseCase = new DeleteCommentUseCase({
      threadsRepository: mockthreadsRepository,
      commentRepository: mockCommentRepository,
    });

    // Action & Assert
    await expect(deleteCommentUseCase.execute(useCasePayload))
      .rejects
      .toThrow('COMMENT_NOT_FOUND');
  });

  it('should throw error when comment is not in the thread', async () => {
    // Arrange
    const useCasePayload = {
      threadId: 'thread-123',
      commentId: 'comment-123',
      owner: 'user-123',
    };

    const mockthreadsRepository = {
      verifyThreadExist: jest.fn(() => Promise.resolve()),
    };

    const mockCommentRepository = {
      getCommentById: jest.fn(() => Promise.resolve({
        id: 'comment-123',
        thread_id: 'thread-999', // Different thread
        owner: 'user-123',
      })),
      softDeleteComment: jest.fn(),
    };

    const deleteCommentUseCase = new DeleteCommentUseCase({
      threadsRepository: mockthreadsRepository,
      commentRepository: mockCommentRepository,
    });

    // Action & Assert
    await expect(deleteCommentUseCase.execute(useCasePayload))
      .rejects
      .toThrow('COMMENT_NOT_FOUND');
  });

  it('should throw error when user is not the comment owner', async () => {
    // Arrange
    const useCasePayload = {
      threadId: 'thread-123',
      commentId: 'comment-123',
      owner: 'user-123',
    };

    const mockthreadsRepository = {
      verifyThreadExist: jest.fn(() => Promise.resolve()),
    };

    const mockCommentRepository = {
      getCommentById: jest.fn(() => Promise.resolve({
        id: 'comment-123',
        thread_id: 'thread-123',
        owner: 'user-123',
      })),
      verifyCommentOwner: jest.fn(() => Promise.reject(new Error('COMMENT_NOT_OWNER'))),
      softDeleteComment: jest.fn(),
    };

    const deleteCommentUseCase = new DeleteCommentUseCase({
      threadsRepository: mockthreadsRepository,
      commentRepository: mockCommentRepository,
    });

    // Action & Assert
    await expect(deleteCommentUseCase.execute(useCasePayload))
      .rejects
      .toThrow('COMMENT_NOT_OWNER');
  });

  it('should call softDeleteComment after all verifications pass', async () => {
    // Arrange
    const useCasePayload = {
      threadId: 'thread-123',
      commentId: 'comment-123',
      owner: 'user-123',
    };

    const mockthreadsRepository = {
      verifyThreadExist: jest.fn(() => Promise.resolve()),
    };

    const mockCommentRepository = {
      getCommentById: jest.fn(() => Promise.resolve({
        id: 'comment-123',
        thread_id: 'thread-123',
        owner: 'user-123',
      })),
      verifyCommentOwner: jest.fn(() => Promise.resolve()),
      softDeleteComment: jest.fn(() => Promise.resolve()),
    };

    const deleteCommentUseCase = new DeleteCommentUseCase({
      threadsRepository: mockthreadsRepository,
      commentRepository: mockCommentRepository,
    });

    // Action
    await deleteCommentUseCase.execute(useCasePayload);

    // Assert
    expect(mockCommentRepository.softDeleteComment).toHaveBeenCalledTimes(1);
    expect(mockCommentRepository.softDeleteComment).toHaveBeenCalledWith('comment-123');
  });

  it('should use fallback verification when repository has no verifyCommentOwner (owner mismatch)', async () => {
    // Arrange
    const useCasePayload = {
      threadId: 'thread-123',
      commentId: 'comment-123',
      owner: 'user-123',
    };

    const mockthreadsRepository = {
      verifyThreadExist: jest.fn(() => Promise.resolve()),
    };

    const mockCommentRepository = {
      // no verifyCommentOwner defined to trigger fallback
      getCommentById: jest.fn(() => Promise.resolve({
        id: 'comment-123',
        thread_id: 'thread-123',
        owner: 'other-user',
      })),
      softDeleteComment: jest.fn(),
    };

    const deleteCommentUseCase = new DeleteCommentUseCase({
      threadsRepository: mockthreadsRepository,
      commentRepository: mockCommentRepository,
    });

    // Action & Assert
    await expect(deleteCommentUseCase.execute(useCasePayload))
      .rejects
      .toThrow('COMMENT_NOT_OWNER');
  });

  it('should use fallback verification when repository has no verifyCommentOwner (owner match)', async () => {
    // Arrange
    const useCasePayload = {
      threadId: 'thread-123',
      commentId: 'comment-123',
      owner: 'user-123',
    };

    const mockthreadsRepository = {
      verifyThreadExist: jest.fn(() => Promise.resolve()),
    };

    const mockCommentRepository = {
      // no verifyCommentOwner defined to trigger fallback
      getCommentById: jest.fn(() => Promise.resolve({
        id: 'comment-123',
        thread_id: 'thread-123',
        owner: 'user-123',
      })),
      softDeleteComment: jest.fn(() => Promise.resolve()),
    };

    const deleteCommentUseCase = new DeleteCommentUseCase({
      threadsRepository: mockthreadsRepository,
      commentRepository: mockCommentRepository,
    });

    // Action
    await deleteCommentUseCase.execute(useCasePayload);

    // Assert
    expect(mockCommentRepository.softDeleteComment).toHaveBeenCalledWith('comment-123');
  });
});
