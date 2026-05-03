const supabase = require('../config/supabase');

class DbService {
  async getCustomers() {
    const { data, error } = await supabase.from('customers').select('*');
    if (error) throw error;
    return data;
  }

  async getCustomerById(id) {
    const { data, error } = await supabase.from('customers').select('*').eq('id', id).single();
    if (error) throw error;
    return data;
  }

  async updateCustomer(id, updates) {
    const { data, error } = await supabase.from('customers').update(updates).eq('id', id);
    if (error) throw error;
    return data;
  }

  async getLeads(customerId) {
    const { data, error } = await supabase.from('leads').select('*').eq('customer_id', customerId);
    if (error) throw error;
    return data;
  }

  async createPost(post) {
    const { data, error } = await supabase.from('posts').insert(post);
    if (error) throw error;
    return data;
  }

  // Add more methods as needed based on the schema
}

module.exports = new DbService();
