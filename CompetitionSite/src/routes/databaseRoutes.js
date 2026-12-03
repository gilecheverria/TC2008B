import express from 'express';
import * as databaseController from '../controllers/databaseController.js';
import apicache from 'apicache';

const cache = apicache.middleware;
const dbRouter = express.Router();

// Route to create a new record

// Route to get all records, with optional query parameters
// Both the canonical lowercase and the legacy capitalized spellings are accepted.
dbRouter.get(['/allAttempts', '/AllAttempts'],cache('2 minutes'), databaseController.getAllAttempts);

dbRouter.get(['/allAttempts/:year/:classroom', '/AllAttempts/:year/:classroom'],cache('2 minutes'), databaseController.getAllAttempts);

dbRouter.get(['/avgAttempts', '/AvgAttempts'],cache('2 minutes'), databaseController.getAverageAttempts);

dbRouter.get(['/avgAttempts/:year/:classroom', '/AvgAttempts/:year/:classroom'],cache('2 minutes'), databaseController.getAverageAttempts);

dbRouter.post('/validate_attempt', databaseController.validateAttempt);

dbRouter.post('/attempt', databaseController.uploadAttempt);

export {dbRouter};
