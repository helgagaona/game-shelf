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
import { requireLogin } from '../middleware/auth.js';

import { updateUserRoleHandler } from '../controllers/users/roles.js';
import { allCommentsPage, submitComment, deleteCommentHandler } from '../controllers/catalog/comments.js';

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
router.get('/dashboard/all-comments', requireLogin, allCommentsPage);

// Admin Routes
router.get('/dashboard/users', showAllUsers);

// Authentication-related routes at root level
router.get('/logout', processLogout);
router.get('/dashboard', requireLogin, showDashboard);

// Categories routes
router.get('/dashboard/categories', categoriesListingPage); // Categories listing page route
router.get('/dashboard/categories/add-category', categoriesAddPage); // Route to add a new category
router.get('/dashboard/categories/:id/edit', categoriesEditPage); // Route to edit a category

// categories form actions (POST)
router.post('/dashboard/categories', createCategory);
router.post('/dashboard/categories/:id', editCategory);
router.post('/dashboard/categories/:id/deactivate', deactivateCategory);
router.post('/dashboard/categories/:id/activate', activateCategory);

// Game routes
router.get('/dashboard/games', gamesListingPage); // Games listing page route
router.get('/dashboard/games/add-game', gamesAddPage); // Route to add a new game
router.get('/dashboard/games/:id/edit', gamesEditPage); // Route to edit a game

// games form actions (POST)
router.post('/dashboard/games', createGame);
router.post('/dashboard/games/:id', editGame);
router.post('/dashboard/games/:id/deactivate', deactivateGame);
router.post('/dashboard/games/:id/activate', activateGame);

// Route to submit a comment for a specific game
router.post('/games/:boardGameId/comments', requireLogin, submitComment); // Route to submit a comment for a specific game
// Route to update user roles
router.post('/dashboard/users/roles', updateUserRoleHandler); 
// Route to delete a comment
router.post('/dashboard/comments/:commentId/delete', requireLogin, deleteCommentHandler); 

// Route to trigger test error
router.get('/test-error', testErrorPage);


export default router;