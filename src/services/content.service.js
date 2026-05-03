class ContentService {
  async generatePosts(customerData) {
    console.log(`Generating posts for ${customerData.name}...`);
    // Simulated AI generation
    return [
      { content: `Check out our new product for ${customerData.industry}!`, scheduled_at: new Date() },
      { content: `We are leading in ${customerData.industry}!`, scheduled_at: new Date() }
    ];
  }
}

module.exports = new ContentService();
