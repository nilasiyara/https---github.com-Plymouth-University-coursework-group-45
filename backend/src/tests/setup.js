// src/tests/setup.js
import { jest } from '@jest/globals';

// Set a standard timeout (10 seconds is plenty for unit tests)
jest.setTimeout(10000);


// Mock Cloudinary
jest.mock('../config/cloudinary.js', () => ({
  __esModule: true,
  default: {
    uploader: {
      upload: jest.fn().mockResolvedValue({ secure_url: 'http://mock-url.com/image.jpg' })
    }
  }
}));

// Mock Socket.io
jest.mock('../config/socket.js', () => ({
  __esModule: true,
  getIO: () => ({
    emit: jest.fn()
  }),
  initSocket: jest.fn()
}));
