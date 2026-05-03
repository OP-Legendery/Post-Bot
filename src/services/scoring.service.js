class ScoringService {
  scoreCustomer(customer) {
    let score = 0;
    if (customer.subscription_status === 'active') score += 50;
    if (customer.onboarding_completed) score += 30;
    if (customer.posts_count > 10) score += 20;
    return score;
  }

  scoreLead(lead) {
    let score = 0;
    if (lead.interacted) score += 40;
    if (lead.replied) score += 60;
    return score;
  }
}

module.exports = new ScoringService();
