import fs from 'fs';

// Base URL the browser uses to reach this server's API, derived from the
// environment so deployments on non-default hosts/ports work with the
// shipped frontend. Optional overrides: PUBLIC_URL (full base URL) or
// PUBLIC_HOST (hostname only).
function getApiBase(req) {
    const port = process.env.PORT || 3000;
    if (process.env.PUBLIC_URL) {
        return process.env.PUBLIC_URL.endsWith('/') ? process.env.PUBLIC_URL : `${process.env.PUBLIC_URL}/`;
    }
    const host = process.env.PUBLIC_HOST || req.hostname || 'localhost';
    return `http://${host}:${port}/`;
}

function getHomePage(req, res) {
    fs.readFile('public/html/index.html', 'utf8', function(err, data) {
        if (err) {
            console.log(err);
            res.status(500).send('An error occurred');
        }
        else {
            res.send(data.replaceAll('__API_BASE__', getApiBase(req)));
        }
    });
}

export {getHomePage, getApiBase};