/**
 * Middleware to require authentication for protected routes.
 * Redirects to login page if user is not authenticated.
 * Sets res.locals.isLoggedIn = true for authenticated requests.
 */
// Function that requires the user to be logged in to access the route.
const requireLogin = (req, res, next) => {

    // Check if user is logged in via session; we can beef this up later with roles and permissions
    if (req.session && req.session.user) {
        // User is authenticated - set UI state and continue
        res.locals.isLoggedIn = true;
        next();
    } else {
        // User is not authenticated - redirect to login
        console.log('User not authenticated, redirecting to login');
        res.redirect('/login');
    }
};

// Function that requires the user to have either a 'staff' or 'admin' role to access the route.
// Returns a 403 error if the user does not have the required role.
const requireStaffOrAdmin = (req, res, next) => {
    const role = req.session?.user?.role_name;
    if (role === 'staff' || role === 'admin') {
        return next();
    }

    const err = new Error('You do not have permission to access this page');
    err.status = 403;
    return next(err);
};

const requireAdmin = (req, res, next) => {
    const role = req.session?.user?.role_name;
    if (role === 'admin') {
        return next();
    }

    const err = new Error('You do not have permission to access this page');
    err.status = 403;
    return next(err);
};

export { requireLogin, requireStaffOrAdmin, requireAdmin };

