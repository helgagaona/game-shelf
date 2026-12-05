import { getAllCategories, getCategoryById, addCategory, updateCategory, setCategoryActive } from '../../models/catalog/categories.js';

// ROUTE HANDLERS FOR CATEGORY MANAGEMENT PAGES

// Route handler for the "Categories" listing page, only accessible to staff and admin users
const categoriesListingPage = async (req, res) => {
    const categories = await getAllCategories();
    res.render('dashboard/admin/categories/categories', {
        title: 'Categories',
        categories
    });
};

// Route handler for the "Add New Category" page, only accessible to staff and admin users
const categoriesAddPage = (req, res) => {
    res.render('dashboard/admin/categories/add-category', {
        title: 'Add Category',
    });
}

// Route handler for the "Edit Category" page, only accessible to staff and admin users
const categoriesEditPage = async (req, res, next) => {
    const categoryId = req.params.id;
    const category = await getCategoryById(categoryId);

    if (!category) {
        const err = new Error(`Category ${categoryId} not found`);
        err.status = 404;
        return next(err);
    }

    res.render('dashboard/admin/categories/edit-category', {
        title: `Edit Category ${category.id}`,
        category
    });
};

// Helper function to read form data and return an object with the expected properties
const readForm = (body) => ({
    name: (body.name || '').trim(),
    description: (body.description || '').trim(),
    isActive: body.is_active === 'true' // matches name="is_active" on the checkbox; an unchecked box sends nothing
});

// Route handler for creating a new category
const createCategory = async (req, res, next) => {
    // Read form data from the request body
    const { name, description, isActive } = readForm(req.body);

    // Call the addCategory function to insert the new category into the database
    await addCategory(name, description, isActive);

    // Redirect to the categories listing page after successful creation
    res.redirect('/dashboard/categories');

    // TODO: Consider adding error handling for cases where the category creation fails 
    
}

// Route handler for editing an existing category
const editCategory = async (req, res, next) => {
    const { name, description, isActive } = readForm(req.body);
    const updated = await updateCategory(req.params.id, name, description, isActive);
    if (!updated) {
        const err = new Error('Category not found');
        err.status = 404;
        return next(err);
    }
    res.redirect('/dashboard/categories');
    // TODO: Consider adding error handling for cases where the category update fails
};

// This function returns a route handler for activating or deactivating a category based on the isActive parameter. This function creates specific handlers for activating and deactivating categories.

const changeActive = (isActive) => async (req, res, next) => {

    // Call the setCategoryActive function to update the isActive status of the category in the database
    const updated = await setCategoryActive(req.params.id, isActive);

    // If the category was not found, create an error and pass it to the next middleware
    if (!updated) {
        const err = new Error('Category not found');
        err.status = 404;
        return next(err);
    }
    // Redirect to the categories listing page after successful activation/deactivation
    res.redirect('/dashboard/categories');
};

// Create specific handlers for activating and deactivating categories
const deactivateCategory = changeActive(false);
const activateCategory = changeActive(true);


export { categoriesListingPage, categoriesEditPage, categoriesAddPage, createCategory, editCategory, deactivateCategory, activateCategory };