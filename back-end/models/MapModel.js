
import mongoose from 'mongoose'

const mapSchema = new mongoose.Schema({
  number: Number,
  id: String,
  ownerId: String,
  name: String,
  title: String,
  asset: mongoose.Schema.Types.Mixed,
  selectedCountries: [String],
  styleId: String,
  subtitle: String,
  imageStyle: String,
  legendLabels: {
  type: [String],
  default: ['Highlighted regions', 'Other regions']
} ,
  collaborators: {
    type: [String],
    default: []
  }

},{
  timestamps: true
})

export default mongoose.model('Map', mapSchema)
