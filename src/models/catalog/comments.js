import db from '../db.js';

// Function to retrieve comments for a specific game by its ID
const getCommentsByGameId = async (gameId) => {
    const query = `
        SELECT users.name AS "authorName",
            comments.content,
            comments.created_at AS "createdAt"
        FROM comments
        JOIN users ON comments.user_id = users.id
        WHERE comments.game_id = $1 AND comments.active = TRUE
        ORDER BY comments.created_at DESC
    `;
    // Execute the query and return the results
    const { rows } = await db.query(query, [gameId]);
    return rows;
}


// Function to retrieve all comments for admin and staff view

const getAllComments = async () => {
    const query = `
        SELECT comments.id,
            users.email AS "authorEmail",
            board_games.title AS "gameTitle",
            comments.content,
            comments.created_at AS "createdAt",
            comments.active
        FROM comments
        JOIN users ON comments.user_id = users.id
        JOIN board_games ON comments.game_id = board_games.id
        ORDER BY comments.created_at DESC
    `;
    // Execute the query and return the results
    const { rows } = await db.query(query);
    return rows;
};


const addComment = async ({ userId, gameId, content }) => {
    const query = `
        INSERT INTO comments (user_id, game_id, content)
        VALUES ($1, $2, $3)
        RETURNING id
    `;

    // Execute the query and return the newly created comment's ID
    const { rows } = await db.query(query, [userId, gameId, content]);
    return rows[0];
};

const countComments = async () => {
    const query = `
        SELECT COUNT(*) AS "totalComments"
        FROM comments
    `;

    // Execute the query and return the total count of comments
    const { rows } = await db.query(query);
    return parseInt(rows[0].totalComments, 10);
}

const deleteComment = async (commentId) => {
    const query = `
        DELETE FROM comments
        WHERE id = $1
        RETURNING id
    `;

    // Execute the query and return the ID of the deleted comment
    const { rows } = await db.query(query, [commentId]);
    return rows[0];
}

export { getCommentsByGameId, getAllComments, addComment, deleteComment, countComments };