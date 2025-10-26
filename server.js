const express = require('express');
const cors = require('cors');
const fetch = require('node-fetch');

const app = express();
app.use(cors());
app.use(express.json());

// Pastebin URL yahan set karein
const PASTEBIN_URL = 'https://pastebin.com/raw/4cuea6Vf';

// Channels data API
app.get('/api/channels', async (req, res) => {
    try {
        console.log('Fetching channels from Pastebin...');
        const response = await fetch(PASTEBIN_URL);
        const playlistData = await response.text();
        
        const channels = parsePlaylist(playlistData);
        console.log(`Loaded ${channels.length} channels`);
        res.json({ channels: channels });
    } catch (error) {
        console.error('Error:', error);
        res.status(500).json({ error: 'Failed to load channels' });
    }
});

// Health check
app.get('/', (req, res) => {
    res.json({ 
        message: 'TV App Backend is running!',
        endpoints: {
            channels: '/api/channels'
        }
    });
});

function parsePlaylist(playlistData) {
    const lines = playlistData.split('\n').filter(line => line.trim() !== '');
    const channels = [];
    let currentChannel = null;

    lines.forEach((line) => {
        if (line.startsWith('#EXTINF:')) {
            const channelName = line.split(',')[1]?.trim() || `Channel ${channels.length + 1}`;
            currentChannel = { name: channelName, url: '' };
        } else if (line.startsWith('http')) {
            if (currentChannel) {
                currentChannel.url = line.trim();
                channels.push(currentChannel);
                currentChannel = null;
            } else {
                channels.push({
                    name: `Channel ${channels.length + 1}`,
                    url: line.trim()
                });
            }
        }
    });
    
    return channels;
}

const PORT = 3000;
app.listen(PORT, '0.0.0.0', () => {
    console.log(`🚀 TV App Backend running on http://localhost:${PORT}`);
    console.log(`📺 Access channels at: http://localhost:${PORT}/api/channels`);
    console.log(`🔗 Using Pastebin URL: ${PASTEBIN_URL}`);
});
