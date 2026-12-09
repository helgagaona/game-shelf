import db from '../db.js';

const getCopiesByGameId = async (gameId) => {
    const { rows } = await db.query(
        `SELECT id, game_id, copy_number, condition, availability_status
           FROM game_copies
          WHERE game_id = $1
          ORDER BY copy_number`,
        [gameId]
    );
    return rows;
};

export { getCopiesByGameId };