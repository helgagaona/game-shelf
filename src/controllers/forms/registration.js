import { Router } from 'express';
import { body, validationResult } from 'express-validator';
import bcrypt from 'bcrypt';
import { emailExists, saveUser, getAllUsers } from '../../models/forms/registration.js';

const router = Router();

/**
 * Validation rules for user registration
 */
const registrationValidation = [
    body('firstName')
        .trim()
        .isLength({ min: 2 })
        .withMessage('First name must be at least 2 characters'),
    body('lastName')
        .trim()
        .isLength({ min: 2 })
        .withMessage('Last name must be at least 2 characters'),
    body('email')
        .trim()
        .isEmail()
        .normalizeEmail()
        .withMessage('Must be a valid email address'),
    body('password')
        .isLength({ min: 8 })
        .matches(/[0-9]/)
        .withMessage('Password must contain at least one number'),
    body('confirmPassword')
        .custom((value, { req }) => value === req.body.password)
        .withMessage('Passwords must match')
];

/**
 * Display the registration form page.
 */
const showRegistrationForm = (req, res) => {
    // TODO: Render the registration form view (forms/registration/form)
    res.render('forms/registration', {
        title: 'User Registration'
    });
};

/**
 * Handle user registration with validation and password hashing.
 */
const processRegistration = async (req, res) => {
    // Check for validation errors
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
    const fieldErrors = errors.formatWith(({ msg }) => msg).mapped();

    return res.status(400).render('forms/registration', {
        title: 'User Registration',
        errors: fieldErrors,
        formData: {
            firstName: req.body.firstName,
            lastName: req.body.lastName,
            email: req.body.email,
            terms: req.body.terms === 'yes'
        }
    });
}

    // Extract validated data from request body
    // TODO: Destructure firstName, lastName, email, password from req.body
    const { firstName, lastName, email, password } = req.body;


    try {
        // Check if email already exists in database
        // TODO: Call emailExists(email) and store the result in a variable
        const emailAlreadyExists = await emailExists(email);

        if (emailAlreadyExists) {
            // TODO: Log message: 'Email already registered'
            console.log('Email already registered');
            // TODO: Redirect back to /registration
            res.redirect('/registration');
            return;
        }

        // Hash the password before saving to database
        // TODO: Use bcrypt.hash(password, 10) to hash the password
        const hashedPassword = await bcrypt.hash(password, 10);
        // TODO: Store the result in a variable called hashedPassword
        // const hashedPassword = await bcrypt.hash(password, 10);

        // Save user to database with hashed password
        // TODO: Call saveUser(firstName, lastName, email, hashedPassword)
        await saveUser(firstName, lastName, email, hashedPassword);

        // TODO: Log success message to console
        console.log('User registered successfully');
        res.redirect('/login');
        } catch (error) {
            // TODO: Log the error to console
            console.error('Error during registration:', error);
            // TODO: Redirect back to /registration
            res.redirect('/registration');
    }
};

/**
 * Display all registered users.
 */
const showAllUsers = async (req, res) => {
    const users = await getAllUsers();
    res.render('dashboard/admin/users/index', {
        title: 'Users',
        users
    });
};

/**
 * GET /registration - Display the registration form
 */
router.get('/', showRegistrationForm);

/**
 * POST /registration - Handle registration form submission with validation
 */
router.post('/', registrationValidation, processRegistration);

export default router;
export { showAllUsers };