import { BrowserRouter, Routes, Route } from "react-router-dom";
import LandingPage from "./pages/LandingPage";
import ProductsPage from "./pages/ProductsPage";
import CheckoutPage from "./pages/CheckoutPage";
import OrdersPage from "./pages/OrdersPage";

const USER_EMAIL = "sunil@ecom.ai";

function App() {
    return (
        <BrowserRouter>
            <Routes>
                <Route path="/" element={<LandingPage />} />
                <Route path="/products" element={<ProductsPage email={USER_EMAIL} />} />
                <Route path="/checkout/:productId" element={<CheckoutPage email={USER_EMAIL} />} />
                <Route path="/orders" element={<OrdersPage email={USER_EMAIL} />} />
            </Routes>
        </BrowserRouter>
    );
}

export default App;
