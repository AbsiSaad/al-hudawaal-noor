
Here's the fixed version with all missing closing brackets added:

```javascript
                <div className="space-y-4 stagger-animation">
                  {analytics.noiseStats.map(({ type, count, percentage }) => (
                    <div key={type} className="animate-fade-in-up hover-scale transition-all duration-300">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm font-medium text-slate-700">{type}</span>
                        <span className="text-sm text-slate-600 font-medium">
                          {count} ({percentage}%)
                        </span>
                      </div>
                      <div className="relative">
                        <div className="w-full bg-slate-200 rounded-full h-3 overflow-hidden">
                          <div
                            className="bg-orange-500 h-3 rounded-full transition-all duration-1000 progress-bar shadow-orange"
                            style={{ width: `${percentage}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
```