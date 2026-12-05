import { updateUserRole } from '../../models/users/roles.js';

// Only these role names are accepted from the submitted form.
const allowedRoles = new Set(['member', 'staff', 'admin']);

// Handle the form submission that updates users' roles.
const updateUserRoleHandler = async (req, res) => {

    // Read the submitted roles; use an empty object if the request has no roles field.
    const roles = req.body.roles || {};

    // Store validated updates before writing anything to the database.
    const updates = [];

    // Each form field is named like "roles[user_12]" and contains that user's selected role.
    for (const [key, roleName] of Object.entries(roles)) {

        // Remove the "user_" prefix to get the database user ID.
        const userId = key.startsWith('user_') ? key.slice(5) : '';

        // Reject malformed IDs and role names not in the allowed list.
        if (!/^\d+$/.test(userId) || !allowedRoles.has(roleName)) {
            return res.status(400).send('Invalid user role data.');
        }

        // Keep the validated ID and role together for the database updates below.
        updates.push({ userId, roleName });
    }

    // Don't report success if the form submitted no role selections.
    if (updates.length === 0) {
        return res.status(400).send('No role changes were submitted.');
    }

    try {
        // Save each validated user's selected role.
        for (const update of updates) {
            const success = await updateUserRole(update.userId, update.roleName);

            // The model returns false if it couldn't find the user or role.
            if (!success) {
                return res.status(400).send('A user or role was not found.');
            }
        }

        // Reload the users page so it displays the saved roles.
        return res.redirect('/dashboard/users');
    } catch (error) {
        
        // Log unexpected database errors and return a server error response.
        console.error('Error updating user roles:', error);
        return res.status(500).send('Internal Server Error');
    }
};

export { updateUserRoleHandler };