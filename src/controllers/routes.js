// creates a modular, mountable route handler. A Router instance is a complete middleware and routing system; for this reason, it is often referred to as a “mini-app”.
import { Router } from 'express';

// Bring the functions needed
import { addLocalVariables } from '../middleware/global.js';
import { catalogPage, gameDetailPage } from './catalog/catalog.js';
import {
    categoriesListingPage,
    categoriesAddPage,
    categoriesEditPage,
    createCategory,
    editCategory,
    deactivateCategory,
    activateCategory
} from '../controllers/categories/categories.js';
import {
    gamesListingPage,
    gamesAddPage,
    gamesEditPage,
    createGame,
    editGame,
    deactivateGame,
    activateGame
} from '../controllers/games/games.js';

import registrationRoutes, { showAllUsers } from './forms/registration.js';

import { 
    homePage, testErrorPage} from '../controllers/index.js';

import loginRoutes, { processLogout, showDashboard } from './forms/login.js';
import { requireLogin, requireStaffOrAdmin, requireAdmin } from '../middleware/auth.js';

import { updateUserRoleHandler } from '../controllers/users/roles.js';
import { allCommentsPage, submitComment, deleteCommentHandler } from '../controllers/catalog/comments.js';

import { requestPage, submitRequest, myRequestsPage, allRequestsPage } from '../controllers/games/requests.js';

import { showGameCopiesPage } from './games/copies.js';






// Create a new router instance
const router = Router();

// Router middleware
// Add catalog-specific styles to all catalog routes
router.use('/', (req, res, next) => {
    res.addStyle('<link rel="stylesheet" href="/css/main.css">');
    next();
});
// Route definitions that connect URL paterns to handler functions

// Home and basic pages
router.get('/', homePage);

// Catalog routes
router.get('/games', catalogPage);
router.get('/games/:boardGameId', gameDetailPage);

// Registration and Login Routes
router.use('/registration', registrationRoutes);
router.use('/login', loginRoutes);

// User dashboard routes
router.get('/dashboard/all-comments', requireLogin, requireStaffOrAdmin,allCommentsPage);

// Admin Routes
router.get('/dashboard/users', requireLogin, requireStaffOrAdmin, showAllUsers);

// Authentication-related routes at root level
router.get('/logout', processLogout);
router.get('/dashboard', requireLogin, showDashboard);

// Categories routes (GET)
router.get('/dashboard/categories', requireLogin, requireStaffOrAdmin, categoriesListingPage); // Categories listing page route
router.get('/dashboard/categories/add-category', requireLogin, requireStaffOrAdmin, categoriesAddPage); // Route to add a new category
router.get('/dashboard/categories/:id/edit', requireLogin, requireStaffOrAdmin, categoriesEditPage); // Route to edit a category

// categories form actions (POST)
router.post('/dashboard/categories', requireLogin, requireStaffOrAdmin, createCategory);
router.post('/dashboard/categories/:id', requireLogin, requireStaffOrAdmin, editCategory);
router.post('/dashboard/categories/:id/deactivate', requireLogin, requireStaffOrAdmin, deactivateCategory);
router.post('/dashboard/categories/:id/activate', requireLogin, requireStaffOrAdmin, activateCategory);

// Game routes (GET)
router.get('/dashboard/games', requireLogin, requireStaffOrAdmin, gamesListingPage); // Games listing page route
router.get('/dashboard/games/add-game', requireLogin, requireStaffOrAdmin, gamesAddPage); // Route to add a new game
router.get('/dashboard/games/:id/edit', requireLogin, requireStaffOrAdmin, gamesEditPage); // Route to edit a game

// games form actions (POST)
router.post('/dashboard/games', requireLogin, requireStaffOrAdmin, createGame);
router.post('/dashboard/games/:id', requireLogin, requireStaffOrAdmin, editGame);
router.post('/dashboard/games/:id/deactivate', requireLogin, requireStaffOrAdmin, deactivateGame);
router.post('/dashboard/games/:id/activate', requireLogin, requireStaffOrAdmin, activateGame);


// Route to submit a comment for a specific game
router.post('/games/:boardGameId/comments', requireLogin, submitComment); // Route to submit a comment for a specific game

// Route to update user roles
router.post('/dashboard/users/roles', requireLogin, requireAdmin, updateUserRoleHandler); 

// Route to delete a comment
router.post('/dashboard/comments/:commentId/delete', requireLogin, requireStaffOrAdmin, deleteCommentHandler); 

// Route to trigger test error
router.get('/test-error', testErrorPage);

// Request Boardgames
router.get('/requests/new/:boardGameId', requireLogin, requestPage);
router.post('/requests', requireLogin, submitRequest);
router.get('/dashboard/my-requests', requireLogin, myRequestsPage);
router.get('/dashboard/all-requests', requireLogin, requireStaffOrAdmin, allRequestsPage);


router.get('/dashboard/games/:gameId/copies', requireLogin, requireStaffOrAdmin, showGameCopiesPage);

export default router;