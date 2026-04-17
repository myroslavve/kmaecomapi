import express from 'express';
import path from 'node:path';

import routes from './routes';
import CONFIG from './config';
import { errorHandler } from './middleware/errorHandler';

const app = express();
const uploadAbsoluteDir = path.resolve(process.cwd(), CONFIG.uploadDir);

app.use('/uploads', express.static(uploadAbsoluteDir));
app.use(routes);
app.use(errorHandler);

export default app;
