const express = require('express');
const axios = require('axios');
const cheerio = require('cheerio');
const app = express();

const PORT = process.env.PORT || 3000;

const url = 'https://damro.lk/product-category/office-furniture/office-chairs/';

const products = [];

// Scrape once at startup (like climate API)
axios.get(url)
  .then(response => {
    const html = response.data;
    const $ = cheerio.load(html);

    $('section.product').each((index, element) => {
      const image = $(element).find('img').attr('src');
      const title = $(element).find('.product-details h5').text().trim();
      const type = $(element).find('.product-details p').text().trim();
      const price = $(element).find('.product-price h4').text().trim();

      if (title && price) {
        products.push({
          image,
          title,
          type,
          price
        });
      }
    });
  })
  .catch(err => console.log('Scraping error:', err.message));

// Home route
app.get('/', (req, res) => {
  res.json('Welcome to my Product API');
});

// Product route
app.get('/product', (req, res) => {
  res.json(products);
});

// Start server
app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
