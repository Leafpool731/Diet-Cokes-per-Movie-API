# Diet Coke Estimator API

A Node.js/Express API that estimates how many Diet Coke cans are needed to watch a TV show using the TVMaze API.

## Setup

```bash
npm install
npm start
```

Server runs on port 3000 by default.

## Usage

**GET** `/coke-estimate?title=ShowName&consumption_rate=1.5&unit=hours`

**Query Parameters:**
- `title` - TV show name
- `consumption_rate` - Cans per hour (positive number)
- `unit` - `"hours"` or `"minutes"`

**Example:**
```bash
curl "http://localhost:3000/coke-estimate?title=Breaking%20Bad&consumption_rate=1.5&unit=hours"
```

## Known Issues

- Sums all episodes for a show, not specific seasons.

