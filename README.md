# Restaurant POS System

A simple, mobile-responsive Point of Sale (POS) system for restaurants built with vanilla HTML, CSS, and JavaScript.

## Features

1. **Menu Display** - Browse menu items by category
2. **Shopping Cart** - Add items, adjust quantities, and manage cart
3. **Payment Processing** - Generate QR code bills and print receipts
4. **Sales Reporting** - View monthly sales statistics with daily breakdown
5. **Menu Management** - Add, edit, and delete menu items with image support
6. **Image Management** - Upload images, add via URL, or search stock photos
7. **Mobile Responsive** - Fully responsive design for all devices

## Setup

1. Open `index.html` in a web browser
2. No build tools or installation required!

## Usage

### Adding Menu Items

1. Go to "Manage Menu"
2. Fill in the item details (name, description, price, category)
3. Add an image using one of three methods:
   - **Upload**: Select an image file from your device
   - **URL**: Paste an image URL
   - **Search**: Search for stock photos (requires Unsplash API key for full functionality)
4. Click "Save Item"

### Processing Orders

1. Browse the menu and click "Add to Cart" on desired items
2. Go to "Cart" to review your order
3. Adjust quantities or remove items as needed
4. Click "Pay Now" to generate a bill with QR code
5. The bill will be printed (or saved as PDF)

### Viewing Sales Reports

1. Go to "Sales Report"
2. Select a month from the dropdown
3. View statistics: Total Revenue, Transactions, Average Transaction, Daily Breakdown
4. Click "Export CSV" to download sales data

### Clearing Cart

Click the "Clear Cart" button in the cart view (confirmation required)

## Data Storage

All data is stored in the browser's localStorage:
- Menu items
- Cart contents
- Sales/transaction history

**Note**: Data is stored locally and will be cleared if browser data is cleared.

## Image Search Setup (Optional)

For full image search functionality:

1. Get a free API key from [Unsplash Developers](https://unsplash.com/developers)
2. Update the API endpoint in `js/menu.js` (function `handleImageSearch`)
3. Replace the demo endpoint with: `https://api.unsplash.com/search/photos?query=${query}&client_id=YOUR_API_KEY`

## Browser Compatibility

Works in all modern browsers that support:
- ES6 JavaScript
- localStorage
- CSS Grid and Flexbox

## License

Free to use and modify.

