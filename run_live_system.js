const { createTaxiOrder, SETTLEMENT, BASE_FARE_KZT } = require('./zhairem_taxi');
console.log('LIVE OK:', SETTLEMENT, BASE_FARE_KZT, createTaxiOrder({ phone: '77478632459', pickup: 'Орталық алаң', dropoff: 'Вокзал' }).summary);
