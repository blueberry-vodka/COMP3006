const request = require('supertest');
const { JWT_SECRET } = process.env;
const Util = require('./util');

describe('Util Functions', () => {
  describe('log', () => {
    it('should log the current time and arguments', async () => {
      const consoleLogSpy = jest.spyOn(console, 'log').mockImplementation();
      Util.log('test message', { user: 'testUser' });
      expect(consoleLogSpy).toHaveBeenCalledWith('2025-07-15 12:34:56:789 --> test message', { user: 'testUser' });
      consoleLogSpy.mockRestore();
    });

    it('should handle errors gracefully', async () => {
      const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation();
      Util.log(new Error('test error'));
      expect(consoleErrorSpy).toHaveBeenCalledWith('error', { message: 'test error', stack: expect.any(String) });
      consoleErrorSpy.mockRestore();
    });
  });

  describe('clone', () => {
    it('should clone a simple object', () => {
      const obj = { name: 'John', age: 30 };
      const clonedObj = Util.clone(obj);
      expect(clonedObj).toEqual(obj);
      expect(clonedObj).not.toBe(obj);
    });

    it('should clone a nested object', () => {
      const obj = { name: 'John', address: { city: 'New York' } };
      const clonedObj = Util.clone(obj);
      expect(clonedObj).toEqual(obj);
      expect(clonedObj.address).toEqual(obj.address);
      expect(clonedObj.address).not.toBe(obj.address);
    });
  });

  describe('generateToken', () => {
    it('should generate a valid token', async () => {
      const userInfo = { id: 1, username: 'testUser' };
      const token = Util.generateToken(userInfo);
      expect(token).toBeDefined();
      expect(token).toMatch(/^[a-zA-Z0-9-]+\. [a-zA-Z0-9-]+\. [a-zA-Z0-9-]+$/);
    });
  });

  describe('checkTokenVerify', () => {
    it('should verify a valid token', async () => {
      const userInfo = { id: 1, username: 'testUser' };
      const token = Util.generateToken(userInfo);
      const decoded = Util.checkTokenVerify(token);
      expect(decoded).toEqual(userInfo);
    });

    it('should return an error for an invalid token', async () => {
      const response = await request(app)
        .get('/user/profile')
        .set('Authorization', 'Bearer invalidToken');
      expect(response.statusCode).toBe(401);
      expect(response.body.message).toBe('Invalid token');
    });
  });
});
