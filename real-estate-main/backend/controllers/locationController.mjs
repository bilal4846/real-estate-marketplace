// // Free API integration - use countrystatecity.in API (get API key from their site)
// const CSC_API_KEY = process.env.CSC_API_KEY;

// export const getCountries = async (req, res) => {
//   try {
//     const response = await axios.get('https://api.countrystatecity.in/v1/countries', {
//       headers: { 'X-CSCAPI-KEY': CSC_API_KEY }
//     });
//     res.json(response.data);
//   } catch (err) {
//     res.status(500).json({ msg: 'Failed to fetch countries' });
//   }
// };

// export const getStates = async (req, res) => {
//   const { countryCode } = req.params;
//   try {
//     const response = await axios.get(`https://api.countrystatecity.in/v1/countries/${countryCode}/states`, {
//       headers: { 'X-CSCAPI-KEY': CSC_API_KEY }
//     });
//     res.json(response.data);
//   } catch (err) {
//     res.status(500).json({ msg: 'Failed to fetch states' });
//   }
// };

// export const getCities = async (req, res) => {
//   const { countryCode, stateCode } = req.params;
//   try {
//     const response = await axios.get(`https://api.countrystatecity.in/v1/countries/${countryCode}/states/${stateCode}/cities`, {
//       headers: { 'X-CSCAPI-KEY': CSC_API_KEY }
//     });
//     res.json(response.data);
//   } catch (err) {
//     res.status(500).json({ msg: 'Failed to fetch cities' });
//   }
// };