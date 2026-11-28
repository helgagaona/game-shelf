import { body, validationResult } from 'express-validator';
import { findUserByEmail, verifyPassword } from '../../models/forms/login.js';
import { Router } from 'express';

const router = Router();

/**
 * Validation rules for login form
 */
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

const invalidCredentialsRedirect = (res) => res.redirect('/login?error=invalid');

/**
 * Display the login form.
 */
const showLoginForm = (req, res) => {
    const errors = req.query.error === 'invalid'
        ? { form: 'Invalid email or password' }
        : {};

    res.render('forms/login', {
        title: 'User Login',
        errors
    });
};

/**
 * Process login form submission.
 */
const processLogin = async (req, res) => {
    // Check for validation errors
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
        const validationDetails = errors.array().map(({ path, msg }) => ({ path, msg }));
        console.error('Login validation failed:', validationDetails);
        return invalidCredentialsRedirect(res);
    }

    const { email, password } = req.body;

    try {
        const user = await findUserByEmail(email);

        if (!user) {
            console.warn('Login failed: user not found');
            return invalidCredentialsRedirect(res);
        }

        const passwordIsValid = await verifyPassword(password, user.password);
        if (!passwordIsValid) {
            console.warn('Login failed: invalid password');
            return invalidCredentialsRedirect(res);
        }

        // SECURITY: Remove password from user object before storing in session
        delete user.password;

        req.session.user = {
            id: user.id,
            name: user.name,
            email: user.email,
            created_at: user.created_at,
            role_name: user.role_name
        };
        return res.redirect('/dashboard');
    } catch (error) {
        // Model functions do not catch errors, so handle them here
        console.error('Error processing login:', error);
        return invalidCredentialsRedirect(res);
    }
};

/**
 * Handle user logout.
 * 
 * NOTE: connect.sid is the default session cookie name since we did not
 * specify a custom name when creating the session in server.js.
 */
const processLogout = (req, res) => {
    // First, check if there is a session object on the request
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

            /**
             * Clear the session cookie from the browser anyway, so the client
             * does not keep sending an invalid session ID.
             */
            res.clearCookie('connect.sid');

            /** 
             * Normally we would respond with a 500 error since logout did not fully succeed.
             * Example: return res.status(500).send('Error logging out');
             * 
             * Since this is a practice site, we will redirect to the home page anyway.
             */
            return res.redirect('/');
        }

        // If session destruction succeeded, clear the session cookie from the browser
        res.clearCookie('connect.sid');

        // Redirect the user to the home page
        res.redirect('/');
    });
};

/**
 * Display protected dashboard (requires login).
 */
const showDashboard = (req, res) => {
    const user = req.session?.user;
    const sessionData = req.session;

    if (!user) {
        return res.redirect('/login');
    }

    const userHasPassword = Object.hasOwn(user, 'password');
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

    const isAdmin = user.role_name === 'admin';

    return res.render(isAdmin ? 'dashboard/admin' : 'dashboard/member', {
        title: isAdmin ? 'Admin Dashboard' : 'Member Dashboard',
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