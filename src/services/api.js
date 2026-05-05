// Mock API Service for Indian Railways PNR Status
// This simulates network requests so you can build the UI without a real API key.

export const fetchPnrStatus = async (pnrNumber) => {
  const pnr = pnrNumber.trim();

  if (!/^\d{10}$/.test(pnr)) {
    throw new Error("Invalid PNR format. Must be 10 digits.");
  }

  const url = `https://irctc-indian-railway-pnr-status.p.rapidapi.com/getPNRStatus/${pnr}`;
  const options = {
    method: 'GET',
    headers: {
      'x-rapidapi-key': '10884a5d90mshc5ec11b470b56bfp1d4730jsn1d5efdecac08',
      'x-rapidapi-host': 'irctc-indian-railway-pnr-status.p.rapidapi.com'
    }
  };

  try {
    const response = await fetch(url, options);
    const result = await response.json();
    
    // Check if the API returned an error message
    if (result.success === false || result.message) {
      throw new Error(result.message || "Failed to fetch PNR status");
    }

    // Map the live data to the format the UI expects
    // The API response might vary, so we use fallbacks
    const data = result.data || result;
    return {
      status: "success",
      trainNo: data.trainNumber || data.trainNo || "N/A",
      trainName: data.trainName || "N/A",
      boardingDate: data.dateOfJourney || data.doj || data.boardingDate || "N/A",
      from: data.sourceStation || data.fromStation || data.from || "N/A",
      to: data.destinationStation || data.toStation || data.to || "N/A",
      boardingPoint: data.boardingPoint || "N/A",
      reservationUpto: data.reservationUpto || "N/A",
      class: data.journeyClass || data.class || "N/A",
      chartStatus: data.chartPrepared ? "Chart Prepared" : (data.chartStatus || "Chart Not Prepared"),
      passengers: (data.passengerList || data.passengers || []).map((p, index) => ({
        no: p.passengerSerialNumber || p.passengerNumber || index + 1,
        bookingStatus: p.bookingStatusDetails || p.bookingStatus || "N/A",
        currentStatus: p.currentStatusDetails || p.currentStatus || "N/A"
      }))
    };
  } catch (error) {
    throw new Error(error.message || "Failed to connect to Indian Railways API");
  }
};
