const express = require('express');
const axios = require('axios');
const cheerio = require('cheerio');
const app = express();
const PORT = 3000;

const url = 'https://damro.lk/product-category/office-furniture/office-chairs/';

app.get('/product', async (req, res) => {
  try {
    const { data } = await axios.get(url);
    const $ = cheerio.load(data);

    const products = [];

    $('section.product').each((index, element) => {
      const image = $(element).find('img').attr('src');
      const title = $(element).find('.product-details h5').text().trim();
      const description = $(element).find('.product-details p').text().trim();
      const price = $(element).find('.product-price h4').text().trim();

      if (title && price) {
        products.push({
          image,
          title,
          description,
          price
        });
      }
    });

    res.json(products);
  } catch (error) {
    console.error('Scraping error:', error.message);
    res.status(500).json({ error: 'Failed to scrape products' });
  }
});

app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
