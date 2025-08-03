# frontend
## configuration backend api
> ./src/ApiHelper.js
```javascript
const ApiHost = "http://127.0.0.1:54321";
```
## configuration backend websocket
> ./src/chatHelper.js
```javascript
const ApiHost = "127.0.0.1:54321";
```

```shell
cd ./frontend
npm install
npm run dev
```
## unit test
```shell
cd ./frontend
npm run test
```

# backend
.env visible
```shell
PORT=54321 # port for backend
DBConnect=mongodb://train-booking:train-booking@localhost:27017/train-booking # connect to mongodb
JWT_SECRET=train@booking  # jwt secret
UNIT_TEST_USERNAME=unit_test_user  # unit test username
```


```shell
cd ./backend
npm install
npm run dev
```
## unit test
```shell
cd ./backend
npm run test
```