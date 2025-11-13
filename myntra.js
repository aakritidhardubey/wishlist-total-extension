// Content script for Myntra
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'getCartTotal') {
    const cartData = extractMyntraCartData();
    sendResponse(cartData);
  }
  return true;
});

function extractMyntraCartData() {
  try {
    let total = 0;
    let itemCount = 0;
    const detectedPrices = [];

    // Check if we're on wishlist or cart
    const isWishlist = window.location.href.includes('wishlist');
    
    // Wishlist specific selector - use the exact price selector
    const wishlistSelector = '.itemdetails-boldFont';
    
    // Cart specific selectors
    const cartSelectors = [
      '.item-price',
      '.itemComponents-base-price',
      '[class*="price"]',
      '.product-price'
    ];

    let prices = [];
    
    if (isWishlist) {
      // For wishlist, use the specific price selector
      const elements = document.querySelectorAll(wishlistSelector);
      console.log(`Found ${elements.length} price elements with selector: ${wishlistSelector}`);
      prices = Array.from(elements);
    } else {
      // For cart, try multiple selectors
      for (const selector of cartSelectors) {
        const elements = document.querySelectorAll(selector);
        if (elements.length > 0) {
          prices = Array.from(elements);
          console.log(`Found ${prices.length} elements with selector: ${selector}`);
          break;
        }
      }
    }

    prices.forEach(priceElement => {
      const priceText = priceElement.textContent.trim();
      console.log('Price text found:', priceText);
      
      // Match price pattern (Rs. or ₹ symbol followed by numbers)
      const priceMatch = priceText.match(/(?:Rs\.?|₹)?\s*(\d+(?:,\d+)*(?:\.\d+)?)/);
      
      if (priceMatch) {
        const price = parseFloat(priceMatch[1].replace(/,/g, ''));
        if (!isNaN(price) && price > 0) {
          detectedPrices.push(price);
          total += price;
          itemCount++;
        }
      }
    });

    console.log('Detected prices:', detectedPrices);
    console.log('Total:', total, 'Items:', itemCount);

    return { total, itemCount };
  } catch (error) {
    console.error('Error extracting Myntra data:', error);
    return { total: 0, itemCount: 0 };
  }
}
