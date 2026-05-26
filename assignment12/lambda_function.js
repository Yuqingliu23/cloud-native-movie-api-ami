const HEADERS = { 'Content-Type': 'application/json' };
const TMDB_API_KEY = process.env.TMDB_API_KEY; // Injected through environment variables
const TMDB_BASE_URL = 'https://api.themoviedb.org/3/movie';
const IMAGE_BASE_URL = 'https://image.tmdb.org/t/p/w500';
const API_BASE_URL = 'http://api.yuqingliu.me/v1';
const API_EMAIL = process.env.API_EMAIL; // Email for API authentication
const API_PASSWORD = process.env.API_PASSWORD; // Password for API authentication

export const handler = async (event) => {
    console.log("Raw Event:", JSON.stringify(event, null, 2));
    
    // Validate movie_id existence
    if (!event.pathParameters?.movie_id) {
        return formatResponse(400, { error: "movie id is required" });
    }
    
    const movieId = event.pathParameters.movie_id;
    const idNum = parseInt(movieId, 10);
    
    // Validate movie_id format and range
    if (isNaN(idNum)) {
        return formatResponse(400, { error: 'invalid movie id' });
    }
    if (idNum < 1) { // TMDB ID is typically >=1
        return formatResponse(400, { error: 'movie id is out of range' });
    }
    
    try {
        // Step 1: Authenticate with the API to get JWT token
        const authResponse = await fetch(`${API_BASE_URL}/login`, {
            method: 'POST',
            headers: HEADERS,
            body: JSON.stringify({
                email: API_EMAIL,
                password: API_PASSWORD
            })
        });
        
        if (!authResponse.ok) {
            throw new Error(`Authentication failed: ${authResponse.statusText}`);
        }
        
        const authData = await authResponse.json();
        const token = authData.token || authData.access_token; // Adjust based on actual response structure
        
        if (!token) {
            throw new Error('No authentication token received');
        }
        
        // Step 2: Get movie mapping data using the token
        const mappingResponse = await fetch(`${API_BASE_URL}/link/${idNum}`, {
            headers: {
                ...HEADERS,
                'Authorization': token
            }
        });
        
        if (!mappingResponse.ok) {
            if (mappingResponse.status === 404) {
                return formatResponse(404, { error: 'movie mapping not found' });
            }
            throw new Error(`Mapping API error: ${mappingResponse.statusText}`);
        }
        
        const mappingData = await mappingResponse.json();
        
        // Use tmdbId from the mapping if available, otherwise use the original id
        const tmdbId = mappingData.tmdbId || idNum;
        
        // Step 3: Call TMDB API with the mapped ID
        const tmdbResponse = await fetch(`${TMDB_BASE_URL}/${tmdbId}?api_key=${TMDB_API_KEY}`);
        if (!tmdbResponse.ok) {
            if (tmdbResponse.status === 404) {
                return formatResponse(404, { error: 'movie not found in TMDB,tmdbId:' + tmdbId });
            }
            throw new Error(`TMDB API error: ${tmdbResponse.statusText}`);
        }
        
        const tmdbData = await tmdbResponse.json();
        const posterPath = tmdbData.poster_path;
        
        if (!posterPath) {
            return formatResponse(404, { error: 'poster not available' });
        }
        
        // Build the actual poster URL
        const posterUrl = `${IMAGE_BASE_URL}${posterPath}`;
        
        // Get the actual poster size using a HEAD request
        const posterSizeResponse = await fetch(posterUrl, { method: 'HEAD' });
        if (!posterSizeResponse.ok) {
            throw new Error(`Failed to get poster size: ${posterSizeResponse.statusText}`);
        }
        
        // Get Content-Length header which contains the file size in bytes
        const posterSize = parseInt(posterSizeResponse.headers.get('Content-Length'), 10) || 0;
        
        const responseData = {
            movie_id: idNum,
            tmdb_id: tmdbId,
            imdb_id: mappingData.imdbId,
            title: tmdbData.title,
            poster_url: posterUrl,
            poster_size: posterSize, // poster size in bytes
            message: "post details fetched successfully"
        };
        
        // Handle Content-Type
        const contentType = event.headers?.['Content-Type']?.toLowerCase() || 'application/json';
        return formatResponse(200, responseData, contentType);
        
    } catch (error) {
        console.error('API Integration Error:', error);
        return formatResponse(500, { error: 'failed to fetch movie data: ' + error.message });
    }
};

// format response function
function formatResponse(statusCode, data, contentType = 'application/json') {
    const isPlainText = contentType.includes('text/plain');
    const body = isPlainText ? 
        Object.entries(data).map(([k, v]) => `${k}: ${v}`).join('\n') : 
        JSON.stringify(data);
    
    return {
        statusCode,
        headers: { 'Content-Type': contentType },
        body
    };
}