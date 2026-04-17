/**
 * Generates a single simulated environmental sample object.
 *
 * @param {number} index - The index used to create a unique ID for the sample.
 * @returns {object} A comprehensive sample data object.
 */
export function randomSample(index) {
  // Generate padded ID, e.g., 'S-0001'
  const id = `S-${String(index).padStart(4, '0')}`;
  
  const locations = ['Harbor A', 'River Bend', 'Coastline Pier', 'Reservoir 3', 'Lakeview'];
  const location = locations[Math.floor(Math.random() * locations.length)];
  
  // Volume (500 to 1999) and count (50 to 499)
  const volume = 500 + Math.floor(Math.random() * 1500);
  const count = 50 + Math.floor(Math.random() * 450);
  
  // Date is within the last 240 days
  const millisecondsIn240Days = 1000 * 60 * 60 * 24 * 240;
  const date = new Date(Date.now() - Math.floor(Math.random() * millisecondsIn240Days));
  
  // Define plastic types and their display colors
  const colors = { PET: '#38bdf8', PP: '#34d399', PS: '#f59e0b', PVC: '#c084fc' };
  
  // Generate random percentages
  const types = Object.entries(colors).map(([name, color]) => ({
    name,
    percent: Math.random(),
    color
  }));
  
  // Normalize percentages so they sum up to 100
  const sum = types.reduce((a, b) => a + b.percent, 0);
  types.forEach(t => t.percent = (t.percent / sum) * 100);
  
  // Simulated particle size distribution counts
  const sizeBuckets = {
    '<50µm': parseFloat((10 + Math.random() * 40).toFixed(2)),
    '50-100µm': parseFloat((10 + Math.random() * 30).toFixed(2)),
    '100-200µm': parseFloat((5 + Math.random() * 20).toFixed(2)),
    '>200µm': parseFloat((1 + Math.random() * 10).toFixed(2))
  };

  return { id, location, volume, count, date, types, sizeBuckets };
}

/**
 * Generates an array of historical random samples.
 *
 * @param {number} [n=24] - The number of samples to generate.
 * @returns {Array<object>} An array of sample objects.
 */
export const history = (n = 24) => {
  return Array.from({ length: n }, (_, i) => randomSample(i + 1));
};

/**
 * Creates a simulated live data stream that pushes new samples to subscribers
 * at a fixed interval.
 *
 * @param {number} [interval=1500] - The delay in milliseconds between samples.
 * @returns {object} An object with subscribe and stop methods.
 */
export const liveStream = (interval = 1500) => {
  let sampleIndex = 1;
  let timerHandle;
  const listeners = new Set();

  const tick = () => {
    // Generate the next sample
    const newSample = randomSample(sampleIndex++);
    
    // Notify all subscribed listeners
    listeners.forEach(fn => fn(newSample));
    
    // Schedule the next tick
    timerHandle = setTimeout(tick, interval);
  };

  tick(); // Start the stream immediately

  return {
    /**
     * Registers a callback function to receive new samples.
     * @param {function} fn - The callback function (receives the sample object).
     * @returns {function} An unsubscribe function.
     */
    subscribe: (fn) => {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
    
    /**
     * Stops the live data stream.
     */
    stop: () => {
      clearTimeout(timerHandle);
    }
  };
};
