// Content script for Nykaa
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'getCartTotal') {
    // For wishlist, scroll to load all items first
    if (window.location.href.includes('wishlist')) {
      scrollToLoadAll().then(() => {
        const cartData = extractNykaaCartData();
        sendResponse(cartData);
      });
    } else {
      const cartData = extractNykaaCartData();
      sendResponse(cartData);
    }
  }
  return true;
});

async function scrollToLoadAll() {
  return new Promise((resolve) => {
    let lastHeight = document.body.scrollHeight;
    let scrollCount = 0;
    const maxScrolls = 50; // Prevent infinite loop
    
    const scrollInterval = setInterval(() => {
      window.scrollTo(0, document.body.scrollHeight);
      scrollCount++;
      
      setTimeout(() => {
        const newHeight = document.body.scrollHeight;
        if (newHeight === lastHeight || scrollCount >= maxScrolls) {
          clearInterval(scrollInterval);
          window.scrollTo(0, 0); // Scroll back to top
          setTimeout(resolve, 500); // Wait a bit for final render
        }
        lastHeight = newHeight;
      }, 500);
    }, 600);
  });
}

function extractNykaaCartData() {
  try {
    let total = 0;
    let itemCount = 0;
    const detectedPrices = [];

    // Check if we're on wishlist or cart
    const isWishlist = window.location.href.includes('wishlist');
    
    // Wishlist specific selectors - use the exact price selector
    const wishlistSelector = '.css-111z9ua';
    
    // Cart specific selectors
    const cartSelectors = [
      '.item-price',
      '.product-price',
      '[class*="price"]',
      '.css-1fo0v5m'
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
      
      // Match price pattern (₹ symbol followed by numbers)
      const priceMatch = priceText.match(/^₹?\s*(\d+(?:,\d+)*(?:\.\d+)?)/);
      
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
    console.error('Error extracting Nykaa data:', error);
    return { total: 0, itemCount: 0 };
  }
}
