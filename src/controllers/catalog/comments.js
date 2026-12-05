import { addComment, getAllComments, deleteComment, countComments } from '../../models/catalog/comments.js';

const allCommentsPage = async (req, res) => {
    try {
        const comments = await getAllComments();
        const totalComments = await countComments();
        res.render('dashboard/admin/users/all-comments', {
            title: 'All Comments',
            allComments: comments, totalComments
        });
    } catch (err) {
        console.error('Error fetching all comments:', err);
        res.status(500).render('error', { title: 'Error', message: 'Failed to fetch comments.' });
    }
};

const submitComment = async (req, res) => {
    const { boardGameId } = req.params;
    const { content } = req.body;
    const userId = req.session.user.id; // Assuming user ID is stored in session

    try {
        await addComment({ userId, gameId: boardGameId, content });
        res.redirect(`/games/${boardGameId}`); // Redirect back to the game detail page
    } catch (err) {
        console.error('Error submitting comment:', err);
        res.status(500).render('error', { title: 'Error', message: 'Failed to submit comment.' });
    }
};

const deleteCommentHandler = async (req, res, next) => {
    try {
        const deleted = await deleteComment(req.params.commentId);

        if (!deleted) {
            const err = new Error('Comment not found');
            err.status = 404;
            return next(err);
        }

        return res.redirect('/dashboard/all-comments');
    } catch (err) {
        return next(err);
    }
};


export { allCommentsPage, submitComment, deleteCommentHandler};

