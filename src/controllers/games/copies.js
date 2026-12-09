import { getCopiesByGameId } from '../../models/catalog/copies.js';
import { getGameById } from '../../models/catalog/games.js';

const showGameCopiesPage = async (req, res) => {
    const { gameId } = req.params;
    try {
        const game = await getGameById(gameId);
        const copies = await getCopiesByGameId(gameId);
        res.render('dashboard/admin/games/copies', { game, copies, title: `Copies of ${game.title}` });
    } catch (error) {
        console.error(error);
        res.status(500).send('Failed to fetch game copies.');
    }
};

export { showGameCopiesPage };