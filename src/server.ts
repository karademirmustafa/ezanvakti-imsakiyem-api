import { app } from './app';
import "./types/request";
import "./types/express";

const PORT = parseInt(process.env.PORT) || 3000;
const HOST = process.env.LISTEN_HOST || '127.0.0.1';

app.listen(PORT, HOST, () => {
    console.log(`Server running on http://${HOST}:${PORT}`);
});
