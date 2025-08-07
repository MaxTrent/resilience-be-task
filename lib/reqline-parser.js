const axios = require('axios');

class ReqlineParser {
  constructor() {
    this.validMethods = ['GET', 'POST'];
    this.requiredKeywords = ['HTTP', 'URL'];
    this.optionalKeywords = ['HEADERS', 'QUERY', 'BODY'];
  }

  parse(reqline) {
    console.log('Parsing reqline:', reqline);
    
    const segments = this.splitSegments(reqline);
    console.log('Split segments:', segments);
    
    const parsed = this.parseSegments(segments);
    console.log('Parsed data:', parsed);
    
    return parsed;
  }

  splitSegments(reqline) {
    if (!reqline.includes('|')) {
      throw new Error('Missing required pipe delimiter');
    }

    const segments = reqline.split('|').map(s => s.trim());
    
    segments.forEach(segment => {
      if (segment.includes('  ')) {
        throw new Error('Multiple spaces found where single space expected');
      }
    });

    return segments;
  }

  parseSegments(segments) {
    const result = {
      method: null,
      url: null,
      headers: {},
      query: {},
      body: {}
    };

    for (let i = 0; i < segments.length; i++) {
      const segment = segments[i];
      console.log(`Processing segment ${i}:`, segment);

      if (i === 0) {
        this.parseHttpSegment(segment, result);
      } else if (i === 1) {
        this.parseUrlSegment(segment, result);
      } else {
        this.parseOptionalSegment(segment, result);
      }
    }

    this.validateRequired(result);
    return result;
  }

  parseHttpSegment(segment, result) {
    const parts = segment.split(' ');
    
    if (parts.length !== 2) {
      throw new Error('Invalid HTTP segment format');
    }

    const [keyword, method] = parts;

    if (keyword !== 'HTTP') {
      throw new Error('Missing required HTTP keyword');
    }

    if (!this.validMethods.includes(method)) {
      if (method.toLowerCase() === 'get' || method.toLowerCase() === 'post') {
        throw new Error('HTTP method must be uppercase');
      }
      throw new Error('Invalid HTTP method. Only GET and POST are supported');
    }

    result.method = method;
  }

  parseUrlSegment(segment, result) {
    const parts = segment.split(' ');
    
    if (parts.length < 2) {
      throw new Error('Missing required URL keyword');
    }

    const [keyword, ...urlParts] = parts;

    if (keyword !== 'URL') {
      throw new Error('Missing required URL keyword');
    }

    result.url = urlParts.join(' ');
  }

  parseOptionalSegment(segment, result) {
    const spaceIndex = segment.indexOf(' ');
    
    if (spaceIndex === -1) {
      throw new Error('Missing space after keyword');
    }

    const keyword = segment.substring(0, spaceIndex);
    const value = segment.substring(spaceIndex + 1);

    if (!this.optionalKeywords.includes(keyword)) {
      throw new Error('Keywords must be uppercase');
    }

    try {
      const parsedValue = JSON.parse(value);
      
      switch (keyword) {
        case 'HEADERS':
          result.headers = parsedValue;
          break;
        case 'QUERY':
          result.query = parsedValue;
          break;
        case 'BODY':
          result.body = parsedValue;
          break;
      }
    } catch (error) {
      throw new Error(`Invalid JSON format in ${keyword} section`);
    }
  }

  validateRequired(result) {
    if (!result.method) {
      throw new Error('Missing required HTTP keyword');
    }
    if (!result.url) {
      throw new Error('Missing required URL keyword');
    }
  }

  buildFullUrl(url, query) {
    if (Object.keys(query).length === 0) {
      return url;
    }

    const queryString = new URLSearchParams(query).toString();
    const separator = url.includes('?') ? '&' : '?';
    return `${url}${separator}${queryString}`;
  }

  async execute(parsed) {
    const startTime = Date.now();
    console.log('Executing request at:', startTime);

    const fullUrl = this.buildFullUrl(parsed.url, parsed.query);
    console.log('Full URL:', fullUrl);

    const config = {
      method: parsed.method,
      url: fullUrl,
      headers: parsed.headers
    };

    if (parsed.method === 'POST' && Object.keys(parsed.body).length > 0) {
      config.data = parsed.body;
    }

    try {
      const response = await axios(config);
      const endTime = Date.now();
      
      console.log('Request completed with status:', response.status);
      console.log('Response duration:', endTime - startTime, 'ms');

      return {
        request: {
          query: parsed.query,
          body: parsed.body,
          headers: parsed.headers,
          full_url: fullUrl
        },
        response: {
          http_status: response.status,
          duration: endTime - startTime,
          request_start_timestamp: startTime,
          request_stop_timestamp: endTime,
          response_data: response.data
        }
      };
    } catch (error) {
      const endTime = Date.now();
      console.log('Request failed:', error.message);
      
      if (error.response) {
        return {
          request: {
            query: parsed.query,
            body: parsed.body,
            headers: parsed.headers,
            full_url: fullUrl
          },
          response: {
            http_status: error.response.status,
            duration: endTime - startTime,
            request_start_timestamp: startTime,
            request_stop_timestamp: endTime,
            response_data: error.response.data
          }
        };
      }
      
      throw error;
    }
  }
}

module.exports = ReqlineParser;