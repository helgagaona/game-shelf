// This function updates the role of a user in the database based on the provided user ID and role name.
import db from '../db.js';

const updateUserRole = async (userId, roleName) => {
    const query = `
        UPDATE users AS u
        SET role_id = r.id
        FROM roles AS r
        WHERE u.id = $1
          AND r.role_name = $2
        RETURNING u.id
    `;

    const { rows } = await db.query(query, [userId, roleName]);
    return rows.length > 0;
};

export { updateUserRole };