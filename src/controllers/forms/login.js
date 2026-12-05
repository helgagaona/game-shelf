import { body, validationResult } from 'express-validator';
import { findUserByEmail, verifyPassword } from '../../models/forms/login.js';
import { Router } from 'express';

const router = Router();

// Validation rules for login form submission
const loginValidation = [
    body('email')
        .trim()
        .isEmail()
        .withMessage('Please provide a valid email address')
        .normalizeEmail(),

    body('password')
        .isLength({ min: 8 })
        .withMessage('Password is required')
];

// Helper function to redirect to login page with error query parameter
const invalidCredentialsRedirect = (res) => res.redirect('/login?error=invalid');

// Route handler for displaying the login form.
const showLoginForm = (req, res) => {
    const errors = req.query.error === 'invalid'
        ? { form: 'Invalid email or password' }
        : {};

    res.render('forms/login', {
        title: 'User Login',
        errors
    });
};

// LOGIN: Process for Login form submission, including validation and authentication
    // This function handles the login process by validating the input, checking the user's credentials against the database, and managing the session upon successful login.
const processLogin = async (req, res) => {

    // Check for validation errors
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
        // If validation fails save the errors in an array of objects with path and msg properties
        const validationDetails = errors.array().map(({ path, msg }) => ({ path, msg }));

        // Log validation errors for debugging purposes
        console.error('Login validation failed:', validationDetails);

        // Redirect to login page with error query parameter
        return invalidCredentialsRedirect(res);
    }

    // Extract email and password from the request body
    const { email, password } = req.body;

    // Attempt to:
    try {
        // Find the user by email in the database
        const user = await findUserByEmail(email);

        if (!user) {
            console.warn('Login failed: user not found');
            return invalidCredentialsRedirect(res);
        }

        // Verify the provided password against the stored hashed password
        const passwordIsValid = await verifyPassword(password, user.password);

        if (!passwordIsValid) {
            console.warn('Login failed: invalid password');
            return invalidCredentialsRedirect(res);
        }

        // SECURITY: Removes password from user object before storing in session
        delete user.password;

        req.session.user = {
            id: user.id,
            name: user.name,
            email: user.email,
            created_at: user.created_at,
            role_name: user.role_name
        };

        // Save the session and redirect to the dashboard (see showDashboard function for role-based rendering)
        return res.redirect('/dashboard');
    } catch (error) {

        // Log any unexpected errors during the login process
        console.error('Error processing login:', error);
        return invalidCredentialsRedirect(res);
    }
};

// LOGOUT: Process for logging out and destroying the session.
    // This function handles the logout process by destroying the user's session and clearing the session cookie.
    // It ensures that the user is redirected to the home page after logout, regardless of whether the session destruction was successful or not.

const processLogout = (req, res) => {

    // Check if there is a session object on the request

    if (!req.session) {

        // If no session exists, there's nothing to destroy,
        // so we just redirect the user back to the home page
        return res.redirect('/');
    }

    // Call destroy() to remove this session from the store (PostgreSQL in our case)
    req.session.destroy((err) => {
        if (err) {

            // If something goes wrong while removing the session from the database:
            console.error('Error destroying session:', err);

            // Clear the session cookie from the browser anyway, so the client
            // does not keep sending an invalid session ID.
            res.clearCookie('connect.sid');

            // TODO: Test
            // Redirect the user to a generic error page (500 Internal Server Error)
            return res.redirect('/errors/500');
        }

        // If session destruction succeeded, clear the session cookie from the browser
        res.clearCookie('connect.sid');

        // Redirect the user to the home page
        res.redirect('/');
    });
};

// DASHBOARD: Show the dashboard page based on user role (admin or member).
const showDashboard = (req, res) => {

    // Check if the user is logged in by verifying the presence of a user object in the session
    const user = req.session?.user;
    const sessionData = req.session;

    // If no user is found in the session, redirect to the login page
    if (!user) {
        return res.redirect('/login');
    }

    // SECURITY: Ensure password is not present in user object or session data
    const userHasPassword = Object.hasOwn(user, 'password');

    // SECURITY: Ensure password is not present in sessionData.user object
    const sessionUserHasPassword = Object.hasOwn(sessionData.user, 'password');

    if (userHasPassword) {
        console.error('Security error: password found in user object');
    }
    if (sessionUserHasPassword) {
        console.error('Security error: password found in sessionData.user');
    }
    if (userHasPassword || sessionUserHasPassword) {
        delete user.password;
        delete sessionData.user.password;
    }

    // Determine the user is an admin member based on their role_name property
    const isAdmin = user.role_name === 'admin';

    // Determine if the user is a staff member based on their role_name property
    const isStaff = user.role_name === 'staff';

    // Determine the view to render based on the user's role
    const view = isAdmin

    // If the user is an admin, render the admin dashboard view.
        ? 'dashboard/admin'

        // If the user is a staff member, render the staff dashboard view.
        : isStaff
            ? 'dashboard/staff'

            // If the user is neither an admin nor a staff member, render the member dashboard view.
            : 'dashboard/member';

    // Render the appropriate dashboard view with the title, user information, and session data.
    return res.render(view, {
        title: isAdmin
            ? 'Admin Dashboard'
            : isStaff
                ? 'Staff Dashboard'
                : 'Member Dashboard',
        user,
        sessionData
    });
        
};

// Routes
router.get('/', showLoginForm);
router.post('/', loginValidation, processLogin);

// Export router as default, and specific functions for root-level routes
export default router;
export { processLogout, showDashboard };