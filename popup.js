chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
  const url = tabs[0].url;
  const contentDiv = document.getElementById('content');

  if (url.includes('nykaa.com')) {
    chrome.tabs.sendMessage(tabs[0].id, { action: 'getCartTotal' }, (response) => {
      if (chrome.runtime.lastError) {
        contentDiv.innerHTML = '<p class="error">Error: ' + chrome.runtime.lastError.message + '</p>';
        return;
      }
      displayResult(response);
    });
  } else if (url.includes('myntra.com')) {
    chrome.tabs.sendMessage(tabs[0].id, { action: 'getCartTotal' }, (response) => {
      if (chrome.runtime.lastError) {
        contentDiv.innerHTML = '<p class="error">Error: ' + chrome.runtime.lastError.message + '</p>';
        return;
      }
      displayResult(response);
    });
  } else {
    contentDiv.innerHTML = '<p class="error">Please visit Nykaa or Myntra wishlist/cart page</p>';
  }
});

function displayResult(response) {
  const contentDiv = document.getElementById('content');
  
  if (response && response.total !== undefined) {
    contentDiv.innerHTML = `
      <div class="result">
        <div class="total">₹${response.total.toFixed(2)}</div>
        <div class="items">${response.itemCount} item(s) in cart</div>
      </div>
    `;
  } else {
    contentDiv.innerHTML = '<p class="error">Could not calculate total. Make sure you\'re on the cart page.</p>';
  }
}
