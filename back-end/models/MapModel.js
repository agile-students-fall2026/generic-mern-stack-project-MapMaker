
import mongoose from 'mongoose'

const mapSchema = new mongoose.Schema({
  number: Number,
  id: String,
  name: String,
  title: String,
  asset: mongoose.Schema.Types.Mixed,
  selectedCountries: [String],
  styleId: String,
  subtitle: String,
  imageStyle: String,
  legendLabels: [String],
  collaborators: {
    type: [String],
    default: []
  }

},{
  timestamps: true
})

export default mongoose.model('Map', mapSchema)
