const scoringService = require('./src/services/scoring.service');

function testScoring() {
  const customer = {
    subscription_status: 'active',
    onboarding_completed: true,
    posts_count: 15
  };

  const score = scoringService.scoreCustomer(customer);
  console.log('Customer score:', score);
  if (score === 100) {
    console.log('Scoring test passed!');
  } else {
    console.error('Scoring test failed!');
  }
}

testScoring();
