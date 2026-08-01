import { MongoClient, Db } from 'mongodb';

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/civicfix';

let cachedClient: MongoClient | null = null;
let cachedDb: Db | null = null;

export async function getDatabase(): Promise<Db> {
  if (cachedDb) {
    return cachedDb;
  }

  if (!cachedClient) {
    cachedClient = new MongoClient(MONGODB_URI);
    await cachedClient.connect();
  }

  const db = cachedClient.db();
  cachedDb = db;

  // Auto-seed collections if empty
  // await seedDatabase(db);

  return db;
}

async function seedDatabase(db: Db) {
  const issuesCol = db.collection('issues');
  const count = await issuesCol.countDocuments();

  if (count === 0) {
    const defaultIssues = [
      {
        id: 'iss-seed-1',
        title: 'Severe road erosion and cracks near Town Hall',
        description: 'The asphalt road has eroded near Champaben Town Hall, presenting large cracks and uneven surfaces that risk vehicle suspensions.',
        category: 'Damaged Roads',
        severity: 'High',
        status: 'Pending',
        lat: 23.29762,
        lng: 72.33312,
        address: 'Champaben Town Hall, Kadi',
        ward: 'Kadi City Centre',
        city: 'Kadi',
        department: 'Public Works Department (PWD)',
        reporterName: 'Dev Darji',
        reporterEmail: 'dev.darji@gmail.com',
        reporterAvatar: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&q=80&w=100',
        pointsAwarded: false,
        createdAt: new Date().toISOString(),
        upvotes: 8,
        upvotedBy: [],
        comments: [
          {
            id: 'c-1',
            userName: 'Officer Amit Patel',
            userRole: 'Municipal Officer',
            text: 'We have registered this location. Engineering dispatch has been notified.',
            createdAt: new Date().toISOString()
          }
        ],
        estimatedCost: 45000,
        estimatedTime: '72 Hours',
        confidence: 0.94,
        beforeImageUrl: 'https://images.unsplash.com/photo-1515162305285-0293e4767cc2?auto=format&fit=crop&q=80&w=400',
        volunteers: []
      },
      {
        id: 'iss-seed-2',
        title: 'Large active pothole blocking traffic',
        description: 'A deep pothole has formed in the middle of the road. Vehicles are swerving to avoid it, creating a severe hazard.',
        category: 'Pothole',
        severity: 'High',
        status: 'Solved',
        lat: 23.297,
        lng: 72.332,
        address: 'Main Bazar, Kadi (GPS: 23.29731, 72.33215)',
        ward: 'Kadi City Centre',
        city: 'Kadi',
        department: 'Public Works Department (PWD)',
        reporterName: 'Dev Darji',
        reporterEmail: 'dev.darji@gmail.com',
        reporterAvatar: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&q=80&w=100',
        pointsAwarded: true,
        createdAt: new Date(Date.now() - 86400000).toISOString(),
        upvotes: 14,
        upvotedBy: [],
        comments: [],
        estimatedCost: 12500,
        estimatedTime: '48 Hours',
        confidence: 0.98,
        beforeImageUrl: 'https://images.unsplash.com/photo-1515162305285-0293e4767cc2?auto=format&fit=crop&q=80&w=400',
        afterImageUrl: 'https://images.unsplash.com/photo-1541888946425-d81bb19240f5?auto=format&fit=crop&q=80&w=400',
        volunteers: []
      },
      {
        id: 'iss-seed-3',
        title: 'Simulated detection of fallen tree problem',
        description: 'A large tree branch has collapsed across the road on L.P. Savani Road, blocking pedestrian and vehicular traffic.',
        category: 'Fallen Tree',
        severity: 'Medium',
        status: 'Pending',
        lat: 21.1960,
        lng: 72.7834,
        address: 'L.P. Savani Road, Adajan, Surat',
        ward: 'Adajan Ward',
        city: 'Surat',
        department: 'Forest & Parks Department',
        reporterName: 'Dev Darji',
        reporterEmail: 'dev.darji@gmail.com',
        reporterAvatar: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&q=80&w=100',
        pointsAwarded: false,
        createdAt: new Date().toISOString(),
        upvotes: 3,
        upvotedBy: [],
        comments: [],
        estimatedCost: 6000,
        estimatedTime: '12 Hours',
        confidence: 0.92,
        beforeImageUrl: 'https://images.unsplash.com/photo-1508849789987-4e5333c12b78?auto=format&fit=crop&q=80&w=400',
        volunteers: []
      }
    ];
    await issuesCol.insertMany(defaultIssues);
  }
}
