import db from '../db.js';

// Check if there's a request already for this game
const getOpenRequestForGame = async (userId, boardGameId) => {
    const { rows } = await db.query(
        `SELECT id, status
           FROM requests
          WHERE user_id = $1
            AND game_id = $2
            AND status IN ('pending', 'approved', 'checked_out')
          LIMIT 1`,
        [userId, boardGameId]
    );
    return rows[0];
};

// Check available copies
const getAvailableCopies = async (boardGameId) => {
    const { rows } = await db.query(
        `SELECT COUNT(*)::int AS total_copies
           FROM game_copies
          WHERE game_id = $1 AND availability_status = TRUE`,
        [boardGameId]
    );
    return rows[0]?.total_copies || 0;
};

// Create the request and its first entry in the history
const createRequest = async (userId, boardGameId) => {
    const { rows } = await db.query(
        `INSERT INTO requests (user_id, game_id, status)
         VALUES ($1, $2, 'pending')
         RETURNING id, status`,
        [userId, boardGameId]
    );

    const request = rows[0];

    await db.query(
        `INSERT INTO request_status_history (request_id, status, changed_by, note)
         VALUES ($1, $2, $3, $4)`,
        [request.id, request.status, userId, 'Request submitted by the member']
    );

    return request;
};

const getRequestsByUserId = async (userId) => {
    const { rows } = await db.query(
        `SELECT r.id, r.status,
                r.request_date AS "requestDate",
                r.due_date AS "dueDate",
                g.id AS "gameId",
                g.title AS "gameTitle",
                g.image AS "gameImage"
           FROM requests r
           JOIN board_games g ON g.id = r.game_id
          WHERE r.user_id = $1
          ORDER BY r.request_date DESC, r.id DESC`,
        [userId]
    );
    return rows;
};

const getAllRequests = async () => {
    const { rows } = await db.query(
        `SELECT r.id, r.status,
                r.request_date AS "requestDate",
                r.due_date AS "dueDate",
                u.email AS "userEmail",
                g.id AS "gameId",
                g.title AS "gameTitle",
                g.image AS "gameImage"
           FROM requests r
           JOIN users u ON u.id = r.user_id
           JOIN board_games g ON g.id = r.game_id
          ORDER BY r.request_date DESC, r.id DESC`
    );
    return rows;
};

export { getOpenRequestForGame, getAvailableCopies, createRequest, getRequestsByUserId, getAllRequests };