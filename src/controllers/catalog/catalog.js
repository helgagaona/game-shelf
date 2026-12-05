import { getBoardGameById, getSortedBoardGames } from '../../models/catalog/catalog.js';
import { getCommentsByGameId, addComment } from '../../models/catalog/comments.js';

// ROUTE HANDLERS FOR CATALOG PAGES

// Route handler for the game catalog list page
const catalogPage = async (req, res) => {
    const sortBy = req.query.sort || 'available';
    const boardGames = await getSortedBoardGames(sortBy);
    
    // Render the catalog template with the retrieved board games and current sort option
    res.render('games', {
        title: 'Game Shelf',
        boardGames,
        currentSort: sortBy
    });
};

// Route handler for the game detail page
const gameDetailPage = async (req, res, next) => {
    const boardGameId = req.params.boardGameId;
    const boardGame = await getBoardGameById(boardGameId);

    // Handle board game not found
    if (!boardGame) {
        const err = new Error(`Board game ${boardGameId} not found`);
        err.status = 404;
        return next(err);
    }

    const comments = await getCommentsByGameId(boardGameId);

    // Render the game detail template
    res.render('game-detail', {
        title: `${boardGame.id} - ${boardGame.title}`,
        boardGame, comments,
    });
};


export { catalogPage, gameDetailPage };