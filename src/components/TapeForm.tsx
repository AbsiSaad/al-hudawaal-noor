Here's the fixed version with all missing closing brackets added:

```typescript
                        {currentSection?.title}
                        </h3>
                        <p className="text-sm text-gray-600">{currentSection?.description}</p>
                      </div>
                    </>
                  );
                })()}
              </div>
              <button
                onClick={onCancel}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                title="إغلاق"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Form Content */}
          <div className="flex-1 overflow-y-auto">
            <div className="p-6">
              {error && (
                <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg flex items-center gap-2">
                  <AlertCircle className="w-5 h-5 text-red-500" />
                  <p className="text-red-700">{error}</p>
                </div>
              )}
              {renderCurrentSection()}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
```