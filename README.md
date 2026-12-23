# CSE35_FSD_MT2_Uday_Jain_2503201001255
# ShopEase

React (Vite) + Express shopping cart. Products come from DummyJSON, fetched only by the backend.
Requires Node.js 18.18 or newer.

## Run
Terminal 1:
    cd backend
    npm install
    npm run dev        # http://localhost:5000

Terminal 2:
    cd frontend
    npm install
    npm run dev        # http://localhost:5173

Optional: copy each .env.example to .env to change ports or URLs.

## API
GET /products, GET /products/:id, GET /products/search?q=phone
POST /cart {"productId":1,"quantity":2}, GET /cart, PUT /cart/:id {"quantity":3}
DELETE /cart/:id, DELETE /cart/, GET /cart/summary

`:id` in cart routes is the product ID. Quantity 0 is rejected; use DELETE.

## Note
The cart is stored in memory, not a database. Restarting the backend empties it, and all visitors share one cart.