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
      const description = $(element).find('.short-description.list').text().trim();
      const link = $(element).find('a').attr('href');


      if (title && price) {

        products.push({
          image,
          title,
          type,
          price,
          description,
          link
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
app.get('/products', (req, res) => {
  res.json(products);
});

// Route to get all images from a specific product page
app.get('/products/images', async (req, res) => {
  const imageData = [];

  // Iterate over products array (assuming it's already filled with slug info)
  for (const product of products) {
    // Extract the slug from product URL
    const match = product.link.match(/product\/([^\/]+)\//);
    const slug = match ? match[1] : null;

    if (!slug) continue;

    const productUrl = `https://damro.lk/product/${slug}`;

    try {
      const { data } = await axios.get(productUrl);
      const $ = cheerio.load(data);

      const imageUrls = [];
      $('img.iconic-woothumbs-thumbnails__image').each((i, el) => {
        const src = $(el).attr('src');
        if (src) imageUrls.push(src);
      });

      imageData.push({
        slug,
        images: imageUrls
      });
    } catch (error) {
      console.error(`Error scraping ${slug}:`, error.message);
    }
  }

  res.json(imageData);
});

// Start server
app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
