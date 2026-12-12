require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const User = require('../models/User');
const PetReport = require('../models/PetReport');

const SHOWCASE_REPORTS = [
  {
    petName: 'Bruno',
    animalCategory: 'Dog',
    breed: 'Labrador Retriever',
    colour: 'Golden',
    gender: 'Male',
    description: 'Friendly golden Labrador wearing a red nylon collar. Last seen near Indiranagar 100ft Road metro station.',
    images: [{ url: 'https://images.unsplash.com/photo-1552053831-71594a27632d?auto=format&fit=crop&w=900&q=80', publicId: '' }],
    reportType: 'LOST',
    latitude: 12.9784,
    longitude: 77.6408,
    address: 'Indiranagar 100ft Road, near Metro Station',
    city: 'Bengaluru',
    state: 'Karnataka',
    contactNumber: '9845011223',
    contactVisibility: 'PUBLIC',
    reward: '₹5,000',
  },
  {
    petName: 'Milo',
    animalCategory: 'Cat',
    breed: 'Persian',
    colour: 'Orange & White',
    gender: 'Male',
    description: 'Fluffy ginger-and-white cat, responds softly to "Milo". Missing near Richmond Circle.',
    images: [{ url: 'https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?auto=format&fit=crop&w=900&q=80', publicId: '' }],
    reportType: 'LOST',
    latitude: 12.9669,
    longitude: 77.5992,
    address: 'Richmond Road, Langford Gardens',
    city: 'Bengaluru',
    state: 'Karnataka',
    contactNumber: '9845022334',
    contactVisibility: 'PUBLIC',
    reward: '₹2,500',
  },
  {
    petName: 'Coco',
    animalCategory: 'Bird',
    breed: 'Parrot',
    colour: 'Green & Yellow',
    gender: 'Unknown',
    description: 'Found a tame parrot perched on a balcony in Koramangala 4th Block. Very comfortable around people.',
    images: [{ url: 'https://images.unsplash.com/photo-1552728089-57bdde30beb3?auto=format&fit=crop&w=900&q=80', publicId: '' }],
    reportType: 'FOUND',
    latitude: 12.9352,
    longitude: 77.6245,
    address: 'Koramangala 4th Block, 80ft Road',
    city: 'Bengaluru',
    state: 'Karnataka',
    contactNumber: '9845033445',
    contactVisibility: 'PUBLIC',
    reward: '',
  },
  {
    petName: 'Snowball',
    animalCategory: 'Rabbit',
    breed: 'Holland Lop',
    colour: 'White',
    gender: 'Female',
    description: 'Small white rabbit with floppy ears, slipped out of garden gate near Sankey Tank.',
    images: [{ url: 'https://images.unsplash.com/photo-1585110396000-c9ffd4e4b308?auto=format&fit=crop&w=900&q=80', publicId: '' }],
    reportType: 'LOST',
    latitude: 13.0068,
    longitude: 77.5715,
    address: 'Malleswaram 18th Cross, near Sankey Tank',
    city: 'Bengaluru',
    state: 'Karnataka',
    contactNumber: '9845044556',
    contactVisibility: 'PRIVATE',
    reward: '₹1,500',
  },
  {
    petName: 'Gauri',
    animalCategory: 'Cow',
    breed: 'Gir',
    colour: 'Reddish Brown & White',
    gender: 'Female',
    description: 'Gentle Gir cow with curved horns and a brass bell around her neck. Wandered off near Chamundi foothills.',
    images: [{ url: 'https://images.unsplash.com/photo-1570042225831-d98fa7577f1e?auto=format&fit=crop&w=900&q=80', publicId: '' }],
    reportType: 'LOST',
    latitude: 12.2958,
    longitude: 76.6394,
    address: 'Chamundi Hill Road, Mysuru',
    city: 'Mysuru',
    state: 'Karnataka',
    contactNumber: '9845055667',
    contactVisibility: 'PUBLIC',
    reward: '₹8,000',
  },
  {
    petName: 'Simba',
    animalCategory: 'Dog',
    breed: 'Indian Pariah Dog',
    colour: 'Tan & White',
    gender: 'Male',
    description: 'Found friendly young Indie dog wearing a blue reflective collar near Besant Nagar beach.',
    images: [{ url: 'https://images.unsplash.com/photo-1587300003388-59208cc962cb?auto=format&fit=crop&w=900&q=80', publicId: '' }],
    reportType: 'FOUND',
    latitude: 13.0002,
    longitude: 80.2668,
    address: 'Elliot Beach Promenade, Besant Nagar',
    city: 'Chennai',
    state: 'Tamil Nadu',
    contactNumber: '9840011223',
    contactVisibility: 'PUBLIC',
    reward: '',
  },
  {
    petName: 'Pepper',
    animalCategory: 'Goat',
    breed: 'Jamunapari',
    colour: 'White & Brown',
    gender: 'Female',
    description: 'Tall Jamunapari goat with long ears, went missing from farmstead near Race Course Road.',
    images: [{ url: 'https://images.unsplash.com/photo-1524024973431-2ad916746881?auto=format&fit=crop&w=900&q=80', publicId: '' }],
    reportType: 'LOST',
    latitude: 11.0018,
    longitude: 76.9628,
    address: 'Race Course Road, Coimbatore',
    city: 'Coimbatore',
    state: 'Tamil Nadu',
    contactNumber: '9842211223',
    contactVisibility: 'PUBLIC',
    reward: '₹3,000',
  },
  {
    petName: 'Shadow',
    animalCategory: 'Horse',
    breed: 'Marwari',
    colour: 'Dark Bay',
    gender: 'Male',
    description: 'Marwari horse with inward-curving ears and a white star on forehead. Last spotted near Fort Kochi.',
    images: [{ url: 'https://images.unsplash.com/photo-1553284965-83fd3e82fa5a?auto=format&fit=crop&w=900&q=80', publicId: '' }],
    reportType: 'LOST',
    latitude: 9.9658,
    longitude: 76.2421,
    address: 'Princess Street, Fort Kochi',
    city: 'Kochi',
    state: 'Kerala',
    contactNumber: '9847011223',
    contactVisibility: 'PUBLIC',
    reward: '₹15,000',
  },
  {
    petName: 'Cleo',
    animalCategory: 'Cat',
    breed: 'Indian Domestic Shorthair',
    colour: 'Tabby',
    gender: 'Female',
    description: 'Found affectionate tabby cat near Kowdiar Palace junction. Healthy and well-groomed.',
    images: [{ url: 'https://images.unsplash.com/photo-1573865526739-10659fec78a5?auto=format&fit=crop&w=900&q=80', publicId: '' }],
    reportType: 'FOUND',
    latitude: 8.5241,
    longitude: 76.9566,
    address: 'Kowdiar Avenue, Thiruvananthapuram',
    city: 'Thiruvananthapuram',
    state: 'Kerala',
    contactNumber: '9847122334',
    contactVisibility: 'PUBLIC',
    reward: '',
  },
];

async function seed() {
  await connectDB();

  let user = await User.findOne({ email: 'showcase@lostpaws.in' });
  if (!user) {
    user = await User.create({
      name: 'Aarav Nair',
      email: 'showcase@lostpaws.in',
      password: 'LostPawsDemo123',
      phone: '9845011223',
      preferredLocation: { city: 'Bengaluru', state: 'Karnataka' },
    });
  }

  let inserted = 0;
  for (const item of SHOWCASE_REPORTS) {
    const exists = await PetReport.findOne({
      reporter: user._id,
      petName: item.petName,
      city: item.city,
    });
    if (!exists) {
      await PetReport.create({
        ...item,
        reporter: user._id,
        location: {
          type: 'Point',
          coordinates: [item.longitude, item.latitude],
        },
        status: 'ACTIVE',
      });
      inserted++;
    }
  }

  const total = await PetReport.countDocuments({ status: 'ACTIVE' });
  console.log(`Inserted ${inserted} showcase reports. Total active reports in DB: ${total}`);
  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
