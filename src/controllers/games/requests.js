
import { getBoardGameById } from '../../models/catalog/catalog.js';
import {
    getOpenRequestForGame,
    getAvailableCopies,
    createRequest,
    getRequestsByUserId,
    getAllRequests
} from '../../models/catalog/requests.js';

const requestPage = async (req, res, next) => {
    const { boardGameId } = req.params;
    const boardGame = await getBoardGameById(boardGameId);

    if (!boardGame) {
        const err = new Error(`Board game ${boardGameId} not found`);
        err.status = 404;
        return next(err);
    }

    res.render('requests/new', {
        title: `Request to borrow ${boardGame.title}`,
        boardGame
    });
};

const myRequestsPage = async (req, res) => {
    const requests = await getRequestsByUserId(req.session.user.id);
    res.render('requests/my-requests', {
        title: 'My Requests',
        requests
    });
};

const submitRequest = async (req, res, next) => {
    const { gameId: boardGameId } = req.body;
    const userId = req.session.user.id;

    const boardGame = await getBoardGameById(boardGameId);

    if (!boardGame) {
        const err = new Error(`Board game ${boardGameId} not found`);
        err.status = 404;
        return next(err);
    }

    const existing = await getOpenRequestForGame(userId, boardGameId);
    if (existing) {
        const err = new Error(`You already have an open request for this game`);
        err.status = 400;
        return next(err);
    }

    const availableCopies = await getAvailableCopies(boardGameId);
    if (availableCopies <= 0) {
        const err = new Error(`No available copies for this game`);
        err.status = 400;
        return next(err);
    }

    await createRequest(userId, boardGameId);
    return res.redirect('/dashboard/my-requests');
};

const myRequestPage = async (req, res) => {
    const requests = await getRequestsByUserId(req.session.user.id);
    res.render('requests/my-requests', {
        title: 'My Requests',
        requests
    });
};

const allRequestsPage = async (req, res) => {
    const requests = await getAllRequests();
    res.render('requests/all-requests', {
        title: 'All Requests',
        requests
    });
};
export { requestPage, myRequestsPage, submitRequest, myRequestPage, allRequestsPage };